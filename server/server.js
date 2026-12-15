require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const weightSettingsRouter = require("./routes/weightSettingsRoute");
const orderRoutes = require("./routes/orderRoutes");
const locationRoutes = require("./routes/locationRoutes");
const shippingTypeRoutes = require("./routes/shippingTypeRoutes");
const driverRoutes = require("./routes/driverRoutes");
const aiRouter = require("./routes/aiRouter");

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.static("src/public")); // Serve static files from public folder

app.use("/api/users", userRoutes);
app.use("/api/v1/auth", authRoutes);

app.use("/api/weight-settings", weightSettingsRouter);
app.use("/api/orders", orderRoutes);
app.use("/api/locations", locationRoutes);

app.use("/api/ai", aiRouter);

app.use("/api/shipping-types", shippingTypeRoutes);
app.use("/api/drivers", driverRoutes);
// Serve the built React app from the same origin when it exists (production deploy)
const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.get("/healthz", (req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
