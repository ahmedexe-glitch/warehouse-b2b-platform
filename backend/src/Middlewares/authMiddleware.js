const jwt = require("jsonwebtoken");
const User = require("../Models/user");
const Warehouse = require("../Models/warehouse");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");

    // ✅ Fetch full user
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ Base user info
    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.firstName || user.name || "",
      phone: user.phone || "",
    };

    // ✅ MOST IMPORTANT PART ✅
    // Attach warehouseId for warehouse-owner
    if (user.role === "warehouse-owner") {
      const warehouse = await Warehouse.findOne({ userId: user._id }).select("_id");

      req.user.warehouseId = warehouse?._id?.toString() || null;
    }

    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
