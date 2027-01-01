import { Router } from "express";
import Booking from "../models/Booking.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth);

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
