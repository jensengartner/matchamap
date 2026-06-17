import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import mongoose from "mongoose";
import { teaHouseRouter } from "./routes/teaHouses.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.join(__dirname, "..");
dotenv.config({ path: path.join(serverRoot, "server.env") });
dotenv.config({ path: path.join(serverRoot, ".env"), override: true });

const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in environment");
  process.exit(1);
}

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/tea-houses", teaHouseRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "CastError") {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
  });
});

try {
  await mongoose.connect(MONGODB_URI);
  console.log("MongoDB connected");
} catch (err) {
  console.error("MongoDB connection failed:", err.message);
  console.error(
    "Check MONGODB_URI in server/.env, Atlas IP allowlist, and database user password."
  );
  process.exit(1);
}

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Another dev server may still be running, or another app (on macOS, AirPlay Receiver often uses 5000). Quit that process or set PORT=5001 in server/.env or server.env.`
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});
