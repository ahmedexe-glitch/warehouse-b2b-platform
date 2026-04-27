// backend/src/Routes/userRoutes.js
const express = require("express");
const roleMiddleware = require("../Middlewares/roleMiddleware"); // ✅ fixed import (no destructuring)
const { requireMFA } = require("../Middlewares/mfaMiddleware");
const { authenticate } = require("../controllers/authController");
const { adminAccess } = require("../controllers/authController");
const {
  createUser,
  getAllUsers,
  updateUser,
  getUserById,
  deleteUser,
} = require("../controllers/userController.js");

const router = express.Router();

/* ======================================================
   👤 User Routes
====================================================== */

// ✅ Get current logged-in user info
router.get("/me", authenticate, async (req, res) => {
  try {
    const User = require("../Models/user");
    const user = await User.findById(req.user.id).select(
      "firstName lastName email role warehouseId"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("🔥 Error fetching user info:", error);
    res.status(500).json({ message: "Server error while fetching user info" });
  }
});

/* ======================================================
   🛡️ Admin-only routes
====================================================== */
router.get("/admin", authenticate, roleMiddleware(["admin"]), adminAccess);
router.get("/", authenticate, roleMiddleware(["admin"]), getAllUsers);
router.put("/:id", authenticate, roleMiddleware(["admin"]), updateUser);
router.delete("/:id", authenticate, roleMiddleware(["admin"]), deleteUser);

/* ======================================================
   🌐 Public & Protected routes
====================================================== */
router.post("/create", createUser);
router.get("/:id", authenticate, getUserById);

module.exports = router;
