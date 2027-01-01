import mongoose from "mongoose";

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
      index: true
    },
    cinema: { type: String, required: true },
    city: { type: String, required: true },
    auditorium: { type: String, required: true },
    startsAt: { type: Date, required: true, index: true },
    format: { type: String, enum: ["2D", "3D", "IMAX"], default: "2D" },
    price: { type: Number, required: true, min: 1 },
    bookedSeats: { type: [String], default: [] },
    seatHolds: [{
      _id: false,
      seat: { type: String, required: true },
      holdId: { type: String, required: true },
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      expiresAt: { type: Date, required: true }
    }]
  },
  { timestamps: true }
);

showtimeSchema.index({ movie: 1, startsAt: 1 });

export default mongoose.models.Showtime || mongoose.model("Showtime", showtimeSchema);
