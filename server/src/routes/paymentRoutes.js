import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import Booking from "../models/Booking.js";
import PaymentAttempt from "../models/PaymentAttempt.js";
import Showtime from "../models/Showtime.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
const holdDurationMs = 15 * 60 * 1000;
const validSeat = /^[A-H](?:[1-9]|10)$/;

router.use(requireAuth);

function getTestClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || !keyId.startsWith("rzp_test_")) return null;
  return {
    keyId,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret })
  };
}

function validSeats(seats) {
  return Array.isArray(seats)
    && seats.length > 0
    && seats.length <= 10
    && seats.every((seat) => typeof seat === "string" && validSeat.test(seat))
    && new Set(seats).size === seats.length;
}

async function releaseSeatHold(showtimeId, holdId) {
  await Showtime.updateOne(
    { _id: showtimeId },
    { $pull: { seatHolds: { holdId } } }
  );
}

async function refundPayment(client, payment, amountInPaise) {
  let capturedPayment = payment;
  if (capturedPayment.status === "authorized") {
    capturedPayment = await client.payments.capture(
      capturedPayment.id,
      amountInPaise,
      "INR"
    );
  }
  if (capturedPayment.status !== "captured") {
    throw new Error("The payment could not be captured for a refund");
  }
  await client.payments.refund(capturedPayment.id, { amount: amountInPaise });
}

router.post("/orders", async (req, res, next) => {
  const gateway = getTestClient();
  if (!gateway) {
    return res.status(503).json({
      success: false,
      message: "Add Razorpay test keys to server/.env to enable UPI and card checkout."
    });
  }

  const { showtimeId, seats } = req.body || {};
  if (!mongoose.isValidObjectId(showtimeId)) {
    return res.status(400).json({ success: false, message: "Choose a valid showtime" });
  }
  if (!validSeats(seats)) {
    return res.status(400).json({
      success: false,
      message: "Select 1–10 unique seats from rows A–H and seats 1–10"
    });
  }

  try {
    const showtime = await Showtime.findById(showtimeId);
    if (!showtime) {
      return res.status(404).json({ success: false, message: "Showtime not found" });
    }

    const now = new Date();
    if (showtime.startsAt <= now) {
      return res.status(400).json({ success: false, message: "This show has already started" });
    }

    const holdId = randomUUID();
    const expiresAt = new Date(now.getTime() + holdDurationMs);
    await Showtime.updateOne(
      { _id: showtimeId },
      { $pull: { seatHolds: { expiresAt: { $lte: now } } } }
    );

    const availability = [
      { _id: showtimeId, startsAt: { $gt: now }, bookedSeats: { $nin: seats } },
      ...seats.map((seat) => ({
        seatHolds: {
          $not: { $elemMatch: { seat, expiresAt: { $gt: now } } }
        }
      }))
    ];
    const reservation = await Showtime.updateOne(
      { $and: availability },
      {
        $push: {
          seatHolds: {
            $each: seats.map((seat) => ({
              seat,
              holdId,
              user: req.userId,
              expiresAt
            }))
          }
        }
      }
    );

    if (reservation.modifiedCount !== 1) {
      return res.status(409).json({
        success: false,
        message: "One or more seats are no longer available. Refresh and choose again."
      });
    }

    const amountInPaise = Math.round(showtime.price * seats.length * 100);
    try {
      const order = await gateway.client.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `reel_${randomBytes(8).toString("hex")}`,
        notes: {
          showtimeId: showtimeId.toString(),
          userId: req.userId,
          seats: seats.join(",")
        }
      });

      await PaymentAttempt.create({
        user: req.userId,
        showtime: showtimeId,
        seats,
        holdId,
        orderId: order.id,
        amountInPaise,
        expiresAt
      });

      return res.status(201).json({
        success: true,
        keyId: gateway.keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        expiresAt
      });
    } catch (error) {
      try {
        await releaseSeatHold(showtimeId, holdId);
      } catch (releaseError) {
        console.error("Could not release seat hold after order creation failed:", releaseError);
        return next(releaseError);
      }
      return next(error);
    }
  } catch (error) {
    next(error);
  }
});

router.post("/verify", async (req, res, next) => {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature
  } = req.body || {};

  if (typeof orderId !== "string" || typeof paymentId !== "string"
      || typeof signature !== "string" || !/^[a-f\d]{64}$/i.test(signature)) {
    return res.status(400).json({ success: false, message: "Invalid payment verification details" });
  }

  try {
    const attempt = await PaymentAttempt.findOne({ orderId, user: req.userId });
    if (!attempt) {
      return res.status(404).json({ success: false, message: "Payment order not found" });
    }

    const gateway = getTestClient();
    if (!gateway) {
      return res.status(503).json({
        success: false,
        message: "Razorpay test keys are not configured on the server"
      });
    }

    const expectedSignature = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest();
    const submittedSignature = Buffer.from(signature, "hex");
    if (submittedSignature.length !== expectedSignature.length
        || !timingSafeEqual(expectedSignature, submittedSignature)) {
      return res.status(400).json({ success: false, message: "Payment signature verification failed" });
    }

    if (attempt.status === "completed") {
      return res.json({ success: true, message: "Payment verified. Your tickets are confirmed." });
    }
    if (attempt.status !== "pending") {
      const existingBooking = await Booking.findOne({ paymentId });
      if (existingBooking) {
        return res.json({ success: true, message: "Payment verified. Your tickets are confirmed." });
      }
      return res.status(409).json({ success: false, message: "This payment is no longer available for verification" });
    }

    let payment = await gateway.client.payments.fetch(paymentId);
    if (payment.order_id !== orderId || payment.amount !== attempt.amountInPaise
        || payment.currency !== "INR" || !["authorized", "captured"].includes(payment.status)) {
      return res.status(400).json({ success: false, message: "Razorpay payment details do not match this order" });
    }

    const claimedAttempt = await PaymentAttempt.findOneAndUpdate(
      { _id: attempt._id, status: "pending", expiresAt: { $gt: new Date() } },
      { $set: { status: "processing", paymentId } },
      { new: true }
    );
    if (!claimedAttempt) {
      await refundPayment(gateway.client, payment, attempt.amountInPaise);
      await releaseSeatHold(attempt.showtime, attempt.holdId);
      await PaymentAttempt.updateOne(
        { _id: attempt._id, status: { $in: ["pending", "cancelled"] } },
        { $set: { status: "failed", paymentId } }
      );
      return res.status(409).json({
        success: false,
        message: "The seat hold expired. Your test payment has been refunded."
      });
    }

    if (payment.status === "authorized") {
      payment = await gateway.client.payments.capture(paymentId, attempt.amountInPaise, "INR");
    }
    if (payment.status !== "captured") {
      await releaseSeatHold(attempt.showtime, attempt.holdId);
      await PaymentAttempt.updateOne({ _id: attempt._id }, { $set: { status: "failed" } });
      return res.status(402).json({ success: false, message: "Razorpay has not captured this payment" });
    }

    const holdConditions = attempt.seats.map((seat) => ({
      seatHolds: {
        $elemMatch: {
          seat,
          holdId: attempt.holdId,
          user: req.userId,
          expiresAt: { $gt: new Date() }
        }
      }
    }));
    const seatConfirmation = await Showtime.updateOne(
      {
        _id: attempt.showtime,
        startsAt: { $gt: new Date() },
        bookedSeats: { $nin: attempt.seats },
        $and: holdConditions
      },
      {
        $addToSet: { bookedSeats: { $each: attempt.seats } },
        $pull: { seatHolds: { holdId: attempt.holdId } }
      }
    );

    if (seatConfirmation.modifiedCount !== 1) {
      await refundPayment(gateway.client, payment, attempt.amountInPaise);
      await releaseSeatHold(attempt.showtime, attempt.holdId);
      await PaymentAttempt.updateOne({ _id: attempt._id }, { $set: { status: "failed" } });
      return res.status(409).json({
        success: false,
        message: "The seat hold expired. Your test payment has been refunded."
      });
    }

    let booking;
    try {
      booking = await Booking.create({
        user: req.userId,
        showtime: attempt.showtime,
        seats: attempt.seats,
        totalAmount: attempt.amountInPaise / 100,
        bookingCode: `RL-${randomBytes(4).toString("hex").toUpperCase()}`,
        paymentId,
        paymentMethod: payment.method
      });

      const completion = await PaymentAttempt.updateOne(
        { _id: attempt._id, status: "processing" },
        { $set: { status: "completed", booking: booking._id } }
      );
      if (completion.matchedCount !== 1) {
        throw new Error("Could not finalize the payment attempt for the confirmed booking");
      }
    } catch (error) {
      try {
        await Showtime.updateOne(
          { _id: attempt.showtime },
          { $pull: { bookedSeats: { $in: attempt.seats } } }
        );
        if (booking) await Booking.deleteOne({ _id: booking._id });
        await gateway.client.payments.refund(paymentId, { amount: attempt.amountInPaise });
        await PaymentAttempt.updateOne(
          { _id: attempt._id },
          { $set: { status: "failed" } }
        );
      } catch (recoveryError) {
        console.error("Payment recovery failed after booking persistence error:", recoveryError);
        return next(recoveryError);
      }
      return next(error);
    }

    res.status(201).json({
      success: true,
      message: "Payment verified. Your tickets are confirmed.",
      data: booking
    });
  } catch (error) {
    next(error);
  }
});

router.post("/cancel", async (req, res, next) => {
  const { orderId } = req.body || {};
  if (typeof orderId !== "string") {
    return res.status(400).json({ success: false, message: "Order ID is required" });
  }

  try {
    const attempt = await PaymentAttempt.findOneAndUpdate(
      { orderId, user: req.userId, status: "pending" },
      { $set: { status: "cancelled" } },
      { new: true }
    );

    if (!attempt) {
      const existing = await PaymentAttempt.findOne({ orderId, user: req.userId });
      if (!existing) {
        return res.status(404).json({ success: false, message: "Payment order not found" });
      }
      return res.json({ success: true, message: "Payment order is already being processed" });
    }

    await releaseSeatHold(attempt.showtime, attempt.holdId);
    res.json({ success: true, message: "Checkout cancelled and seat hold released" });
  } catch (error) {
    next(error);
  }
});

export default router;
