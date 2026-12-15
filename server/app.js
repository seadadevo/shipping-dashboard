require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const weightSettingsRouter = require("./routes/weightSettingsRoute");
const orderRoutes = require("./routes/orderRoutes");
const locationRoutes = require("./routes/locationRoutes");
const shippingTypeRoutes = require("./routes/shippingTypeRoutes");
const driverRoutes = require("./routes/driverRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// One cached connection, reused by every request (required on serverless hosts)
let dbPromise = null;
function ensureDb() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGO_URI).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

app.get("/healthz", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use(async (req, res, next) => {
  try {
    await ensureDb();
    next();
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    res.status(503).json({ message: "تعذر الاتصال بقاعدة البيانات" });
  }
});

app.use("/api/users", userRoutes);
app.use("/api/v1/auth", authRoutes);

app.use("/api/weight-settings", weightSettingsRouter);
app.use("/api/orders", orderRoutes);
app.use("/api/locations", locationRoutes);

// The AI assistant needs a Chroma server and a Gemini key, so it is loaded
// only where those are configured; the rest of the app never depends on it.
if (process.env.ENABLE_AI === "true") {
  app.use("/api/ai", require("./routes/aiRouter"));
} else {
  app.use("/api/ai", (req, res) =>
    res.status(503).json({ message: "المساعد الذكي غير مفعّل في هذه النسخة" })
  );
}

app.use("/api/shipping-types", shippingTypeRoutes);
app.use("/api/drivers", driverRoutes);

// Serve the built React app from the same origin when it exists
const clientDist = path.join(__dirname, "public");
const clientDistAlt = path.join(__dirname, "..", "client", "dist");
const staticDir = fs.existsSync(clientDist) ? clientDist : fs.existsSync(clientDistAlt) ? clientDistAlt : null;
if (staticDir) {
  app.use(express.static(staticDir));
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}

module.exports = app;
