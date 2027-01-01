import "dotenv/config";
import mongoose from "mongoose";
import app from "./src/app.js";
import { seedCatalog } from "./src/data/seedCatalog.js";

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing. Add it to server/.env.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    await seedCatalog();

    app.listen(PORT, HOST, () => {
      console.log(`ReelTime API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
