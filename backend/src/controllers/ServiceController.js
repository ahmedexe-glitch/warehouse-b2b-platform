// controllers/ServiceController.js
const Service = require("../Models/service");
const WarehouseService = require("../Models/warehouseService");

/* CREATE */
const createService = async (req, res) => {
  const { serviceName, serviceType, price, warehouseId } = req.body;

  try {
    const ownerId = req.user?.id || req.body.ownerId || null;

    // 1️⃣ Create the service
    const newService = await Service.create({
      serviceName,
      serviceType,
      price,
      warehouseId,
      ...(ownerId ? { ownerId } : {}),
    });

    // 2️⃣ Automatically link service ↔ warehouse
    await WarehouseService.create({
      warehouseId,
      serviceId: newService._id,
    });

    return res.status(201).json({
      message: "Service created successfully",
      service: newService,
    });
  } catch (error) {
    console.error("createService error:", error);
    return res.status(500).json({
      message: "Error creating service",
      error: error.message,
    });
  }
};

/* GET ALL */
const getAllServices = async (_req, res) => {
  try {
    const services = await Service.find();
    if (!services.length)
      return res.status(404).json({ message: "No services found" });

    return res.status(200).json({ services });
  } catch (error) {
    console.error("getAllServices error:", error);
    return res.status(500).json({
      message: "Error fetching services",
      error: error.message,
    });
  }
};

/* GET services by warehouse */
const getServicesByWarehouse = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    const warehouseServices = await WarehouseService.find({ warehouseId })
      .populate({
        path: "serviceId",
        model: "Service",
      });

    if (!warehouseServices.length)
      return res
        .status(404)
        .json({ message: "No services found for this warehouse" });

    const services = warehouseServices.map((ws) => ws.serviceId);
    return res.status(200).json({ services });
  } catch (error) {
    console.error("getServicesByWarehouse error:", error);
    return res.status(500).json({
      message: "Error fetching services for warehouse",
      error: error.message,
    });
  }
};

/* UPDATE */
const updateService = async (req, res) => {
  try {
    const { serviceName, serviceType, price } = req.body;
    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      { serviceName, serviceType, price },
      { new: true }
    );

    if (!updatedService)
      return res.status(404).json({ message: "Service not found" });

    return res.status(200).json({
      message: "Service updated successfully",
      service: updatedService,
    });
  } catch (error) {
    console.error("updateService error:", error);
    return res.status(500).json({
      message: "Error updating service",
      error: error.message,
    });
  }
};

/* DELETE */
const deleteService = async (req, res) => {
  try {
    const deletedService = await Service.findByIdAndDelete(req.params.id);
    if (!deletedService)
      return res.status(404).json({ message: "Service not found" });

    // also unlink from warehouse
    await WarehouseService.deleteMany({ serviceId: req.params.id });

    return res.status(200).json({ message: "Service deleted successfully" });
  } catch (error) {
    console.error("deleteService error:", error);
    return res.status(500).json({
      message: "Error deleting service",
      error: error.message,
    });
  }
};

module.exports = {
  createService,
  getAllServices,
  getServicesByWarehouse,
  updateService,
  deleteService,
};
