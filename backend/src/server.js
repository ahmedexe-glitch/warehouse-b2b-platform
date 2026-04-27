// backend/src/server.js
const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");

// ✅ Early Initialization
dotenv.config();

// ✅ MongoDB Early Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/b2bWarehouse";
console.log(`📡 Attempting to connect to MongoDB at: ${MONGO_URI.split('@').pop()}`);

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected!"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    // process.exit(1); // Optional: keep running for debugging other parts
  });

const app = express();

/* =========================================================
   ✅ CORS
========================================================= */
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

/* =========================================================
   ✅ Body parser (NO Stripe webhook, NO express.raw)
========================================================= */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* =========================================================
   ✅ Express Session
========================================================= */
app.use(
  session({
    secret: process.env.SESSION_SECRET || "b2b_warehouse_secret_key_2025",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

/* =========================================================
   ✅ Passport
========================================================= */
const passport = require("./auth/passport");
app.use(passport.initialize());
app.use(passport.session());

/* =========================================================
   ✅ Static Files
========================================================= */
const UPLOADS_DIR = path.join(__dirname, "../Uploads");
app.use("/Uploads/images", express.static(path.join(UPLOADS_DIR, "images")));
app.use("/Uploads/docs", express.static(path.join(UPLOADS_DIR, "docs")));
app.use("/Uploads/invoices", express.static(path.join(UPLOADS_DIR, "invoices")));
app.use("/Uploads/labels", express.static(path.join(UPLOADS_DIR, "labels")));
app.use("/Uploads/pod", express.static(path.join(UPLOADS_DIR, "pod")));
app.use("/uploads", express.static(UPLOADS_DIR));

/* =========================================================
   ✅ Route Imports
========================================================= */
const mainRoutes = require("./Routes");
const warehouseRoutes = require("./Routes/warehouseRoutes");
const inventoryRoutes = require("./Routes/inventoryRoutes");
const warehouseServiceRoutes = require("./Routes/warehouseServiceRoutes");
const paymentRoutes = require("./Routes/paymentRoutes");
const orderRoutes = require("./Routes/orderRoutes");
const shipmentRoutes = require("./Routes/shipmentRoutes");
const analyticsRoutes = require("./Routes/analyticsRoutes");
const supportRoutes = require("./Routes/supportRoutes");
const sustainabilityRoutes = require("./Routes/sustainabilityRoutes");
const securityRoutes = require("./Routes/securityRoutes");
const predictionRoutes = require("./Routes/predictionRoutes");

/* =========================================================
   ✅ Route Mounting
========================================================= */
app.use("/b2bWharehouse", mainRoutes);

// Mounting additional routes not in mainRoutes index if any
app.use("/api/warehouse-services", warehouseServiceRoutes);
app.use("/api/warehouse", warehouseRoutes);
app.use("/api/warehouses", warehouseRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/sustainability", sustainabilityRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/prediction", predictionRoutes);

/* =========================================================
   ✅ Socket.io
========================================================= */
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});
app.set("io", io);

/* =========================================================
   ✅ Global Error Handler
========================================================= */
app.use((err, req, res, next) => {
  console.error("Global Error:", err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : {},
  });
});

/* =========================================================
   ✅ 404 Handler
========================================================= */
app.use("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

/* =========================================================
   ✅ Start Server
========================================================= */
const PORT = process.env.PORT || 5001;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running at http://0.0.0.0:${PORT}`);
});

module.exports = { app, server, io };
