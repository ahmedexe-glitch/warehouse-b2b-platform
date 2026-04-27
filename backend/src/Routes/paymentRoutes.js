const express = require("express");
const router = express.Router();
const {
  createPayment,
  getUserPayments
} = require("../controllers/paymentController");

const passport = require("../auth/passport");

router.post(
  "/create",
  passport.authenticate("jwt", { session: false }),
  createPayment
);

router.get(
  "/my-payments",
  passport.authenticate("jwt", { session: false }),
  getUserPayments
);

module.exports = router;
