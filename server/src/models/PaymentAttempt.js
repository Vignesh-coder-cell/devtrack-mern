import mongoose from "mongoose";

const paymentAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Showtime",
      required: true
    },
    seats: { type: [String], required: true },
    holdId: { type: String, required: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, default: "" },
    amountInPaise: { type: Number, required: true },
    expiresAt: { type: Date, required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "cancelled", "failed"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export default mongoose.models.PaymentAttempt || mongoose.model("PaymentAttempt", paymentAttemptSchema);
