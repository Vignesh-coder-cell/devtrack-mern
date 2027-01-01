import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    synopsis: { type: String, required: true },
    genres: { type: [String], required: true },
    durationMinutes: { type: Number, required: true },
    language: { type: String, required: true },
    certificate: { type: String, required: true },
    rating: { type: Number, required: true, min: 0, max: 10 },
    posterUrl: { type: String, default: "" },
    trailerKey: { type: String, default: "" },
    posterTheme: {
      type: String,
      enum: ["ember", "ocean", "violet", "gold", "forest", "rose"],
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.models.Movie || mongoose.model("Movie", movieSchema);
