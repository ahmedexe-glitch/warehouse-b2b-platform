// backend/src/controllers/sustainabilityController.js
const mongoose = require('mongoose');
const Sustainability = require('../Models/sustainability');
const Warehouse = require('../Models/warehouse');

const trackSustainability = async (req, res) => {
  try {
    const { warehouseId, orderId, energyConsumption, distanceTravelled, fuelType, packagingType, renewableEnergyUsed } = req.body;

    const sustainability = await Sustainability.create({
      warehouseId,
      orderId,
      energyConsumption,
      distanceTravelled,
      fuelType,
      packagingType,
      renewableEnergyUsed,
      reportGeneratedAt: new Date()
    });

    res.status(201).json(sustainability);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getWarehouseReport = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    const reports = await Sustainability.find({ warehouseId })
      .sort({ createdAt: -1 })
      .limit(12);

    const totalCO2 = reports.reduce((sum, r) => sum + r.carbonFootprint, 0);
    const avgGreenScore = reports.reduce((sum, r) => sum + r.greenScore, 0) / reports.length || 0;

    res.json({
      warehouseId,
      totalCO2Saved: totalCO2,
      avgGreenScore: avgGreenScore.toFixed(1),
      reports
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getGreenLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Sustainability.aggregate([
      {
        $group: {
          _id: "$warehouseId",
          avgGreenScore: { $avg: "$greenScore" },
          totalCO2: { $sum: "$carbonFootprint" }
        }
      },
      {
        $lookup: {
          from: 'warehouses',
          localField: '_id',
          foreignField: '_id',
          as: 'warehouse'
        }
      },
      { $unwind: "$warehouse" },
      {
        $project: {
          name: "$warehouse.name",
          location: "$warehouse.location",
          avgGreenScore: 1,
          totalCO2: 1
        }
      },
      { $sort: { avgGreenScore: -1 } },
      { $limit: 10 }
    ]);

    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOwnerDashboard = async (req, res) => {
  try {
    let warehouseId = req.user.warehouseId;

    // If warehouseId is not in req.user, try to find it from the Warehouse model
    if (!warehouseId) {
      const warehouse = await Warehouse.findOne({ userId: req.user.id });
      if (warehouse) {
        warehouseId = warehouse._id;
      }
    }

    if (!warehouseId) {
      return res.json({ totalEnergy: 0, totalCO2: 0, avgScore: 0 });
    }

    const stats = await Sustainability.aggregate([
      { $match: { warehouseId: new mongoose.Types.ObjectId(warehouseId) } },
      {
        $group: {
          _id: null,
          totalEnergy: { $sum: "$energyConsumption" },
          totalCO2: { $sum: "$carbonFootprint" },
          avgScore: { $avg: "$greenScore" }
        }
      }
    ]);

    res.json(stats[0] || { totalEnergy: 0, totalCO2: 0, avgScore: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { trackSustainability, getWarehouseReport, getGreenLeaderboard, getOwnerDashboard };