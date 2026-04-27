const Warehouse = require('../Models/warehouse');
const Sustainability = require('../Models/sustainability');
const UserWarehouse = require('../Models/userWarehouse');
const { validationResult } = require('express-validator');
const geolib = require('geolib');
const axios = require('axios'); // Add for Google API

// Create a new warehouse
const createWarehouse = async (req, res) => {
  const {
    warehouseName,
    regStatus,
    userId,
    warehouseType,
    ownerName,
    ownerContact,
    capacity,
    businessRegNo,
    streetAddress,
    city,
    state,
    zipCode,
    country,
    contactEmail,
    operatingHours,
    amenities,
    safetyCertifications,
    services,
    pricePerMonth,
    latitude,
    longitude,
  } = req.body;

  console.log('Received data:', req.body);
  console.log('Received files:', req.files);

  // Validate input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    return res.status(400).json({ message: 'Invalid input data', errors: errors.array() });
  }

  try {
    const image = req.files?.image ? req.files.image[0].path : null;
    const businessDoc = req.files?.businessDoc ? req.files.businessDoc[0].path : null;
    const insuranceDoc = req.files?.insuranceDoc ? req.files.insuranceDoc[0].path : null;

    // Address validation
    if (!/^\d{5}(-\d{4})?$/.test(zipCode)) { // US zip example; adjust for global
      return res.status(400).json({ message: 'Invalid ZIP code format' });
    }

    // Geo validation with Google Geocoding API (optional, requires key)
    let validatedLat = Number(latitude);
    let validatedLon = Number(longitude);
    try {
      const apiKey = process.env.GOOGLE_API_KEY;
      if (apiKey) {
        const geoRes = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(`${streetAddress}, ${city}, ${state}, ${zipCode}, ${country}`)}&key=${apiKey}`);
        if (geoRes.data.status === 'OK') {
          const { lat, lng } = geoRes.data.results[0].geometry.location;
          validatedLat = lat;
          validatedLon = lng;
        } else {
          return res.status(400).json({ message: 'Invalid address from Geocoding' });
        }
      }
    } catch (geoErr) {
      console.error('Geocoding error:', geoErr);
    }

    // Create warehouse
    const newWarehouse = await Warehouse.create({
      warehouseName,
      regStatus: regStatus || 'Pending', // Default to Pending
      userId,
      warehouseType,
      ownerName,
      ownerContact,
      capacity: Number(capacity),
      businessRegNo,
      streetAddress,
      city,
      state,
      zipCode,
      country,
      contactEmail,
      operatingHours,
      amenities: amenities ? amenities.split(',') : [], // Convert comma-separated string to array
      safetyCertifications: safetyCertifications ? safetyCertifications.split(',') : [],
      services: services ? services.split(',') : ['General'],
      pricePerMonth: Number(pricePerMonth) || 0,
      location: {
        type: 'Point',
        coordinates: [validatedLon, validatedLat],
      },
      image,
      businessDoc,
      insuranceDoc,
    });
    console.log('Warehouse created:', newWarehouse._id);

    // Create UserWarehouse record
    const userWarehouse = await UserWarehouse.create({
      userId: userId,
      warehouseId: newWarehouse._id,
    });
    console.log('UserWarehouse created:', userWarehouse);

    res.status(201).json({
      message: 'Warehouse created successfully',
      warehouseId: newWarehouse._id,
      warehouse: newWarehouse,
    });
  } catch (error) {
    console.error('Error creating warehouse:', error);
    res.status(500).json({ message: 'Error creating warehouse', error: error.message });
  }
};

// Get all warehouses
const getAllWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.find().lean();

    // Enrich with green score
    for (let w of warehouses) {
      const sustainability = await Sustainability.aggregate([
        { $match: { warehouseId: w._id } },
        { $group: { _id: null, avgScore: { $avg: "$greenScore" } } }
      ]);
      w.greenScore = sustainability[0]?.avgScore || 0;
    }

    res.status(200).json({
      message: 'All Warehouses fetched successfully',
      warehouses: warehouses,
    });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    res.status(500).json({ message: 'Error fetching warehouses', error: error.message });
  }
};

// Update a warehouse by ID
const updateWarehouse = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    console.log('Updating warehouse with ID:', req.params.id);
    const updatedWarehouse = await Warehouse.findOneAndUpdate(
      { _id: req.params.id }, // Corrected from warehouseId to _id to match MongoDB
      req.body,
      { new: true }
    );

    if (!updatedWarehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    res.status(200).json({
      message: 'Warehouse updated successfully',
      warehouse: updatedWarehouse,
    });
  } catch (error) {
    console.error('Error updating warehouse:', error);
    res.status(500).json({ message: 'Error updating warehouse', error: error.message });
  }
};

// Get a single warehouse by its _id
const getWarehouseById = async (req, res) => {
  const { id } = req.params;
  try {
    const warehouse = await Warehouse.findById(id);
    if (!warehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.status(200).json({ warehouse });
  } catch (error) {
    console.error('Error fetching warehouse:', error);
    res.status(500).json({
      message: 'Error fetching warehouse',
      error: error.message,
    });
  }
};

// Delete a warehouse by ID
const deleteWarehouse = async (req, res) => {
  try {
    const deletedWarehouse = await Warehouse.findOneAndDelete({
      _id: req.params.id, // Corrected from warehouseId to _id to match MongoDB
    });
    if (!deletedWarehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }
    res.status(200).json({ message: 'Warehouse deleted successfully' });
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    res.status(500).json({ message: 'Error deleting warehouse', error: error.message });
  }
};

// Get warehouses by user
const getWarehousesByUser = async (req, res) => {
  try {
    const userId = req.user.id; // From JWT
    console.log('Fetching warehouses for userId:', userId);
    const userWarehouses = await UserWarehouse.find({ userId }).populate('warehouseId');

    if (!userWarehouses || userWarehouses.length === 0) {
      console.log('No user warehouses found for userId:', userId);
      return res.status(404).json({ message: 'No warehouses found for this user' });
    }

    const warehouses = userWarehouses.map((entry) => entry.warehouseId.toObject ? entry.warehouseId.toObject() : entry.warehouseId);

    // Enrich with green score
    for (let w of warehouses) {
      const sustainability = await Sustainability.aggregate([
        { $match: { warehouseId: w._id } },
        { $group: { _id: null, avgScore: { $avg: "$greenScore" } } }
      ]);
      w.greenScore = sustainability[0]?.avgScore || 0;
    }

    res.status(200).json({
      message: 'Warehouses fetched successfully',
      warehouses,
    });
  } catch (error) {
    console.error('Error in getWarehousesByUser:', error);
    res.status(500).json({ message: 'Error fetching warehouses for user', error: error.message });
  }
};

// Update warehouse registration status
const updateWarehouseRegStatus = async (req, res) => {
  const { regStatus, warehouseId } = req.body;
  try {
    const updatedWarehouse = await Warehouse.findOneAndUpdate(
      { _id: warehouseId },
      { regStatus },
      { new: true }
    );

    if (!updatedWarehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    res.status(200).json({
      message: 'Warehouse registration status updated successfully',
      warehouse: updatedWarehouse,
    });
  } catch (error) {
    console.error('Error updating warehouse registration status:', error);
    res.status(500).json({
      message: 'Error updating warehouse registration status',
      error: error.message,
    });
  }
};

// Get matched warehouses with filters and geo-matching
const getMatchedWarehouses = async (req, res) => {
  const { term, lat, lon, radius = 50000, minCapacity, maxPrice, serviceType, sortBy = 'pricePerMonth' } = req.query;

  console.log('getMatchedWarehouses query params:', { term, lat, lon, radius, minCapacity, maxPrice, serviceType, sortBy });

  try {
    let query = { regStatus: 'Approved' };

    // Name filter
    if (term) {
      query.warehouseName = { $regex: term, $options: 'i' };
    }

    // Capacity filter
    if (minCapacity) {
      query.capacity = { $gte: Number(minCapacity) };
    }

    // Price filter
    if (maxPrice) {
      query.pricePerMonth = { $lte: Number(maxPrice) };
    }

    // Service type filter
    if (serviceType) {
      query.services = serviceType;
    }

    // Geo-location filter
    if (lat && lon && !isNaN(Number(lat)) && !isNaN(Number(lon))) {
      const latitude = Number(lat);
      const longitude = Number(lon);
      // Validate coordinates
      if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        console.log('Invalid coordinates:', { latitude, longitude });
        return res.status(400).json({ message: 'Invalid latitude or longitude values' });
      }
      console.log('Applying geo query:', { longitude, latitude, radius });
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: Number(radius),
        },
      };
    } else {
      console.log('Skipping geo query: Invalid or missing lat/lon');
    }

    console.log('MongoDB query:', query);
    // Add sorting based on sortBy parameter
    let sortOptions = {};
    if (sortBy === 'pricePerMonth') {
      sortOptions.pricePerMonth = 1; // Ascending
    } else if (sortBy === 'capacity') {
      sortOptions.capacity = 1; // Ascending
    } else if (sortBy === 'pricePerMonthDesc') {
      sortOptions.pricePerMonth = -1; // Descending
    } else if (sortBy === 'capacityDesc') {
      sortOptions.capacity = -1; // Descending
    } else {
      sortOptions.pricePerMonth = 1; // Default sorting
    }

    const warehouses = await Warehouse.find(query).sort(sortOptions).lean();

    // Enrich with green score
    for (let w of warehouses) {
      const sustainability = await Sustainability.aggregate([
        { $match: { warehouseId: w._id } },
        { $group: { _id: null, avgScore: { $avg: "$greenScore" } } }
      ]);
      w.greenScore = sustainability[0]?.avgScore || 0;
    }

    console.log('Found warehouses:', warehouses.length);
    res.status(200).json({ warehouses });
  } catch (error) {
    console.error('Error in getMatchedWarehouses:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createWarehouse,
  getAllWarehouses,
  updateWarehouse,
  getWarehouseById,
  deleteWarehouse,
  getWarehousesByUser,
  updateWarehouseRegStatus,
  getMatchedWarehouses,
};