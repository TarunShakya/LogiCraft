import Vehicle from '../models/Vehicle.js';

// Create Vehicle - Only admin
export const createVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: { vehicle } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get All Vehicles
export const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().populate('currentDriver', 'name email role');
    res.status(200).json({ success: true, count: vehicles.length, data: { vehicles } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Vehicle
export const getVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('currentDriver', 'name email');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.status(200).json({ success: true, data: { vehicle } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Vehicle
export const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.status(200).json({ success: true, data: { vehicle } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete Vehicle - Only admin
export const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    res.status(200).json({ success: true, message: 'Vehicle deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};