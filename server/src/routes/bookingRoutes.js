import { randomBytes } from "node:crypto";
import { Router } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Showtime from "../models/Showtime.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();
const validSeat = /^[A-H](?:[1-9]|10)$/;

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  const { showtimeId, seats } = req.body || {};
  if (!mongoose.isValidObjectId(showtimeId)) {
    return res.status(400).json({ success: false, message: "Choose a valid showtime" });
  }
  if (!Array.isArray(seats)
      || seats.length === 0
      || seats.length > 10
      || seats.some((seat) => typeof seat !== "string" || !validSeat.test(seat))
      || new Set(seats).size !== seats.length) {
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

    const seatAvailability = seats.map((seat) => ({
      seatHolds: {
        $not: { $elemMatch: { seat, expiresAt: { $gt: now } } }
      }
    }));
    const reservation = await Showtime.updateOne(
      {
        _id: showtimeId,
        startsAt: { $gt: now },
        bookedSeats: { $nin: seats },
        $and: seatAvailability
      },
      {
        $addToSet: { bookedSeats: { $each: seats } },
        $pull: { seatHolds: { expiresAt: { $lte: now } } }
      }
    );

    if (reservation.modifiedCount !== 1) {
      return res.status(409).json({
        success: false,
        message: "One or more seats are no longer available. Refresh and choose again."
      });
    }

    let booking;
    try {
      booking = await Booking.create({
        user: req.userId,
        showtime: showtimeId,
        seats,
        totalAmount: showtime.price * seats.length,
        bookingCode: `RL-${randomBytes(4).toString("hex").toUpperCase()}`
      });
    } catch (error) {
      try {
        await Showtime.updateOne(
          { _id: showtimeId },
          { $pull: { bookedSeats: { $in: seats } } }
        );
      } catch (rollbackError) {
        console.error("Could not release seats after booking creation failed:", rollbackError);
        return next(rollbackError);
      }
      return next(error);
    }

    res.status(201).json({
      success: true,
      message: "Your tickets are confirmed.",
      data: booking
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "showtime",
        populate: { path: "movie", select: "title posterTheme posterUrl durationMinutes" }
      })
      .lean();

    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
});

export default router;
