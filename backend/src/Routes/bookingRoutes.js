const express = require("express");
const passport = require("../auth/passport");
const {
  createBooking,
  getUserBookings,
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  cancelBooking,
  getBookingById,
  removeBooking, // ✅ added new controller
} = require("../controllers/bookingController");

const router = express.Router();

// ===============================
// CUSTOMER ROUTES
// ===============================
router.post("/", passport.authenticate("jwt", { session: false }), createBooking);
router.get("/user", passport.authenticate("jwt", { session: false }), getUserBookings);
router.delete("/:bookingId/cancel", passport.authenticate("jwt", { session: false }), cancelBooking);

// ===============================
// OWNER ROUTES — keep these BEFORE `/:bookingId`
// ===============================
router.get("/owner", passport.authenticate("jwt", { session: false }), getOwnerBookings);
router.put("/:bookingId/approve", passport.authenticate("jwt", { session: false }), approveBooking);
router.put("/:bookingId/reject", passport.authenticate("jwt", { session: false }), rejectBooking);
router.put("/:bookingId/remove", passport.authenticate("jwt", { session: false }), removeBooking); // ✅ NEW ROUTE

// ===============================
// SHARED / LOOKUP ROUTES
// ===============================
router.get("/:bookingId", passport.authenticate("jwt", { session: false }), getBookingById);

module.exports = router;
