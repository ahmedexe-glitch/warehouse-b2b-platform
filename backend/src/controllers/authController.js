const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../Models/user");

// Controller function to create a JWT token
const createJwt = async (req, res) => {
  console.log("Creating JWT for user:", req.user);
  const payload = {
    id: req.user._id,
    role: req.user.role,
    email: req.user.email,
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "60m" });
  res.json({ token });
};

// Controller function for admin access
const adminAccess = async (req, res) => {
  res.send("Welcome Admin!");
};

// Generate JWT token based on email and role
const jwtToken = async (req, res) => {
  const { email, role = "user" } = req.body;

  try {
    // Check if the user already exists
    let existingUser = await User.findOne({ email });

    let payload;
    if (existingUser) {
      payload = {
        id: existingUser._id,
        role: existingUser.role,
        email: existingUser.email,
      };
    } else {
      payload = {
        id: '683aeed90e4084e1dc4a0420', // Consider creating a new user instead of using a hardcoded ID
        role: role,
        email: email,
      };
    }
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "60m",
    });

    res.status(200).json({
      message: existingUser ? "Token generated for existing user" : "New user created and token generated",
      token,
      user: existingUser,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating token", error: error.message });
  }
};

// Authenticate middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Forbidden: Invalid token" });
  }
};

// Logout function
const logout = async (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(400).json({ message: "No token provided" });
  }

  // Add token to a blacklist (if implemented)
  res.status(200).json({ message: "Logged out successfully" });
};

// Login function
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "60m" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, role: user.role, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};

// Login with Google function
const loginWithGoogle = async (req, res) => {
  const { email } = req.body;

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "60m" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, role: user.role, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};

// Reset Password function
const resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error resetting password", error: error.message });
  }
};

module.exports = {
  createJwt,
  adminAccess,
  jwtToken,
  authenticate,
  logout,
  login,
  loginWithGoogle,
  resetPassword,
};