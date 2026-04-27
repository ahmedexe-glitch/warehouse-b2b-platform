// backend/src/Models/user.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allow null for non-google users
    },

    firstName: {
      type: String,
      required: function () {
        return !this.googleId; // required only for email/password accounts
      },
    },

    lastName: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },

    phone: {
      type: String,
      unique: true,
      sparse: true,
      required: function () {
        return !this.googleId;
      },
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
    },

    role: {
      type: String,
      enum: ["admin", "customer", "warehouse-owner"],
      required: true,
      default: "customer",
    },

    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
    },

    // === SECURITY MODULE FIELDS ===
    twoFactorSecret: { type: String },
    twoFactorEnabled: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    failedLoginAttempts: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },
    lockUntil: { type: Date },

    gdprConsent: { type: Boolean, default: false },
    consentGivenAt: { type: Date },
  },
  { timestamps: true }
);

// ✅ Indexes (no duplicates)
userSchema.index({ role: 1 });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
