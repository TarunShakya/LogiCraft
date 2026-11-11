import Warehouse from '../models/Warehouse.js';

export const createWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, data: warehouse });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const getWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.find().populate('manager', 'name email');
    res.status(200).json({ success: true, count: warehouses.length, data: warehouses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id).populate('manager');
    if(!warehouse) return res.status(404).json({ success: false, message: 'Warehouse not found' });
    res.status(200).json({ success: true, data: warehouse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: warehouse });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};