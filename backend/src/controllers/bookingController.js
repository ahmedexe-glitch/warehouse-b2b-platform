const Booking = require("../Models/booking");
const Warehouse = require("../Models/warehouse");

/* ======================================================
   📦 CREATE BOOKING (Customer)
   ====================================================== */
const createBooking = async (req, res) => {
  try {
    const { warehouseId, capacity } = req.body;
    const customerId = req.user?._id;
    if (!customerId) return res.status(401).json({ message: "Unauthorized" });

    const warehouse = await Warehouse.findById(warehouseId);
    if (!warehouse) return res.status(404).json({ message: "Warehouse not found" });
    if (warehouse.capacity < capacity)
      return res.status(400).json({ message: "Insufficient capacity" });

    const booking = new Booking({
      warehouseId,
      customerId,
      capacityBooked: capacity,
      totalPrice: warehouse.pricePerMonth * capacity,
      status: "Pending",
    });
    await booking.save();

    res.status(201).json({ message: "Booking created", booking });
  } catch (error) {
    console.error("createBooking error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================================================
   👤 GET USER BOOKINGS (Customer)
   ====================================================== */
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.user._id })
      .populate("warehouseId", "warehouseName city state country pricePerMonth")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

/* ======================================================
   🔍 GET BOOKING BY ID
   ====================================================== */
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate("warehouseId", "warehouseName city state country pricePerMonth")
      .populate("customerId", "firstName lastName email");

    if (!booking) return res.status(404).json({ message: "Not found" });

    // Only customer who booked or owner of warehouse can access
    if (
      booking.customerId._id.toString() !== req.user._id.toString() &&
      booking.warehouseId.userId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.status(200).json({ booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching booking" });
  }
};

/* ======================================================
   🏭 GET OWNER BOOKINGS (Warehouse Owner)
   ====================================================== */
const getOwnerBookings = async (req, res) => {
  try {
    const warehouses = await Warehouse.find({ userId: req.user._id }).select("_id");
    const ids = warehouses.map((w) => w._id);

    const bookings = await Booking.find({ warehouseId: { $in: ids } })
      .populate("customerId", "firstName lastName email")
      .populate("warehouseId", "warehouseName city state country")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching owner bookings" });
  }
};

/* ======================================================
   ✅ APPROVE BOOKING (Owner)
   ====================================================== */
const approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate("warehouseId");
    if (!booking) return res.status(404).json({ message: "Not found" });

    if (booking.warehouseId.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Forbidden" });

    booking.status = "Approved";
    await booking.save();

    res.json({ message: "Approved", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error approving booking" });
  }
};

/* ======================================================
   ❌ REJECT BOOKING (Owner)
   ====================================================== */
const rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate("warehouseId");
    if (!booking) return res.status(404).json({ message: "Not found" });

    if (booking.warehouseId.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Forbidden" });

    booking.status = "Rejected";
    await booking.save();

    res.json({ message: "Rejected", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error rejecting booking" });
  }
};

/* ======================================================
   🚫 CANCEL BOOKING (Customer)
   ====================================================== */
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      customerId: req.user._id,
    });

    if (!booking) return res.status(404).json({ message: "Not found" });
    if (booking.status !== "Pending")
      return res.status(400).json({ message: "Only pending bookings can be cancelled" });

    await Booking.findByIdAndDelete(req.params.bookingId);
    res.json({ message: "Cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error cancelling booking" });
  }
};

/* ======================================================
   🧹 REMOVE BOOKING (Owner/Admin)
   ====================================================== */
const removeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate("warehouseId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Ensure only the owner of the warehouse can remove it
    if (booking.warehouseId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to remove this booking" });
    }

    await Booking.findByIdAndDelete(req.params.bookingId);

    res.status(200).json({ message: "Booking removed successfully" });
  } catch (err) {
    console.error("❌ Error removing booking:", err);
    res.status(500).json({ message: "Server error while removing booking" });
  }
};

/* ======================================================
   🚀 EXPORTS
   ====================================================== */
module.exports = {
  createBooking,
  getUserBookings,
  getBookingById,
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  cancelBooking,
  removeBooking, // ✅ added export
};
