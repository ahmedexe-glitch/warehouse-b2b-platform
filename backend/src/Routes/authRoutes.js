const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const passport = require("passport");
const User = require("../Models/user");

const router = express.Router();

/* =========================================================
   ✅ Helper → Generate JWT
========================================================= */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "b2bwarehouses123",
    { expiresIn: "7d" }
  );
};

/* =========================================================
   ✅ EMAIL → JWT TOKEN
========================================================= */
router.post("/jwt_token", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const token = generateToken(user);
    res.json({
      message: "Token generated successfully",
      token,
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================================================
   ✅ USER LOGIN
========================================================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email & Password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================================================
   ✅ USER REGISTER
========================================================= */
router.post("/register", async (req, res) => {
  try {
    const { email, password, role, firstName, lastName, phone } = req.body;

    if (!email || !password || !role)
      return res
        .status(400)
        .json({ message: "Email, password & role are required" });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email,
      password: hashed,
      role,
      firstName,
      lastName,
      phone,
    });

    const token = generateToken(newUser);

    res.status(201).json({
      message: "Registration successful",
      token,
      user: { id: newUser._id, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================================================
   ✅ GOOGLE AUTH SIGNUP (Redirect to Register with Email)
   URL: /b2bWharehouse/auth/google
========================================================= */

// Step 1 → Redirect to Google
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Step 2 → Google Callback
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    try {
      const user = req.user;

      if (!user || !user.email) {
        console.error("❌ No email returned from Google profile.");
        return res.redirect("http://localhost:5173/register?error=no_email");
      }

      const redirectUrl = `http://localhost:5173/register?email=${encodeURIComponent(
        user.email
      )}`;

      console.log("✅ Redirecting Google signup to:", redirectUrl);
      return res.redirect(redirectUrl);
    } catch (error) {
      console.error("❌ Google callback error:", error);
      res.redirect("http://localhost:5173/register?error=oauth_error");
    }
  }
);

module.exports = router;
