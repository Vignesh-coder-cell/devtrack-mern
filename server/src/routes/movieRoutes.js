import { Router } from "express";
import Movie from "../models/Movie.js";
import Showtime from "../models/Showtime.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const genre = typeof req.query.genre === "string" ? req.query.genre.trim() : "";

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { synopsis: { $regex: escaped, $options: "i" } },
        { genres: { $regex: escaped, $options: "i" } }
      ];
    }
    if (genre) filter.genres = genre;

    const movies = await Movie.find(filter).sort({ rating: -1 }).lean();
    const now = new Date();
    const showtimes = await Showtime.find({
      movie: { $in: movies.map((movie) => movie._id) },
      startsAt: { $gte: now }
    }).sort({ startsAt: 1 }).lean();

    const showtimesByMovie = new Map();
    for (const showtime of showtimes) {
      const key = showtime.movie.toString();
      const list = showtimesByMovie.get(key) || [];
      list.push(showtime);
      showtimesByMovie.set(key, list);
    }

    res.json({
      success: true,
      data: movies.map((movie) => ({
        ...movie,
        showtimes: (showtimesByMovie.get(movie._id.toString()) || []).map((showtime) => ({
          ...showtime,
          heldSeats: (showtime.seatHolds || [])
            .filter((hold) => hold.expiresAt > now)
            .map((hold) => hold.seat)
        }))
      }))
    });
  } catch (error) {
    next(error);
  }
});

export default router;
