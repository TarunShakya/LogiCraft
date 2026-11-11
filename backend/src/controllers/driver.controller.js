import Driver from '../models/Driver.js';

// Create Driver - Only admin
export const createDriver = async (req, res) => {
  try {
    const driver = await Driver.create(req.body);
    const populatedDriver = await driver.populate('user', 'name email role');
    res.status(201).json({ success: true, data: { driver: populatedDriver } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get All Drivers
export const getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().populate('user', 'name email role');
    res.status(200).json({ success: true, count: drivers.length, data: { drivers } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Driver
export const getDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('user', 'name email role');
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.status(200).json({ success: true, data: { driver } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Driver
export const updateDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('user', 'name email role');
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.status(200).json({ success: true, data: { driver } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete Driver - Only admin
export const deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
    res.status(200).json({ success: true, message: 'Driver deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};