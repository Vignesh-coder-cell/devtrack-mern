import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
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
    totalAmount: { type: Number, required: true, min: 1 },
    bookingCode: { type: String, required: true, unique: true },
    paymentId: { type: String, default: "" },
    paymentMethod: { type: String, default: "" },
    status: { type: String, enum: ["confirmed"], default: "confirmed" }
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
