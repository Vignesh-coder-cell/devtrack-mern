export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(error, req, res, next) {
  console.error(error);

  if (error.statusCode === 401) {
    return res.status(503).json({
      success: false,
      message: "Razorpay rejected the API credentials. Set a matching test-mode key ID and secret in server/.env, then restart the backend."
    });
  }

  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource identifier" });
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error"
  });
}
