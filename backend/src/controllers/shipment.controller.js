import Shipment from '../models/Shipment.js';
import Vehicle from '../models/Vehicle.js';
import mongoose from 'mongoose';
import { createNotification } from "./notification.controller.js";
const statusFlow = {
  pending: ['assigned', 'cancelled'],
  assigned: ['in_transit', 'cancelled'],
  in_transit: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: []
};

// Helper - Socket emit
const emitUpdate = (req, event, data) => {
  const io = req.app.get("io");
  if (io) io.emit(event, data);
};

// Create Shipment
export const createShipment = async (req, res) => {
  try {
    // Fix - Frontend chahe flat bheje ya cargo me - Dono handle karo!
    const cargo = {
      weight: req.body.cargo?.weight || req.body.weight || 0,
      type: req.body.cargo?.type || req.body.type || req.body.cargoType || "General",
      description: req.body.cargo?.description || req.body.description || "",
    };

    const shipment = await Shipment.create({
      ...req.body,
      cargo, // <-- Yehi asli fix hai!
      createdBy: req.user._id
    });
    // Socket - Sabko bata do naya shipment aaya!
    emitUpdate(req, "shipment:created", shipment);
    await createNotification(req, { title: "New Shipment Created", message: `Shipment ${shipment._id?.toString().slice(-6)} created`, type: "shipment", link: "/shipments" });
    res.status(201).json({ success: true, data: { shipment } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get All Shipments with populate
export const getShipments = async (req, res) => {
  try {
    const { status, city } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (city) filter['destination.city'] = city;

    const shipments = await Shipment.find(filter)
      .populate('vehicle', 'vehicleNumber type status')
      .populate('driver', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: shipments.length, data: { shipments } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Single Shipment
export const getShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('vehicle')
      .populate('driver', 'name email role')
      .populate('createdBy', 'name email');
    
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    res.status(200).json({ success: true, data: { shipment } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Assign Vehicle + Driver
export const assignShipment = async (req, res) => {
  try {
    const { vehicleId, driverId } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    if (shipment.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Cannot assign shipment with status ${shipment.status}` });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle || vehicle.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Vehicle not available' });
    }

    shipment.vehicle = vehicleId;
    shipment.driver = driverId;
    shipment.status = 'assigned';
    shipment.assignedAt = new Date();
    await shipment.save();

    vehicle.status = 'on_trip';
    vehicle.currentDriver = driverId;
    await vehicle.save();

    const updated = await Shipment.findById(shipment._id).populate('vehicle driver');
    
    // Socket - Assign hua!
    emitUpdate(req, "shipment:update", updated);
await createNotification(req, { title: "Shipment Assigned", message: `Shipment ${updated._id?.toString().slice(-6)} assigned to vehicle`, type: "shipment", link: "/shipments" });
    res.status(200).json({ success: true, message: 'Shipment assigned', data: { shipment: updated } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update Status with workflow validation
export const updateShipmentStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid Shipment ID format' });
    }
    const { status } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    const allowed = statusFlow[shipment.status];
    if (!allowed.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid status transition from ${shipment.status} to ${status}. Allowed: ${allowed.join(', ') || 'none'}` 
      });
    }

    shipment.status = status;
    if (status === 'delivered') {
      shipment.deliveredAt = new Date();
      if (shipment.vehicle) {
        await Vehicle.findByIdAndUpdate(shipment.vehicle, { status: 'available', currentDriver: null });
      }
    }
    await shipment.save();

    //Socket - Status change hua!
    emitUpdate(req, "shipment:update", shipment);
  await createNotification(req, { title: "Shipment Status Updated", message: `Shipment ${shipment._id?.toString().slice(-6)} → ${status}`, type: "shipment", link: "/shipments" });
    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: { shipment } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Dashboard Stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalShipments = await Shipment.countDocuments();
    const pending = await Shipment.countDocuments({ status: 'pending' });
    const assigned = await Shipment.countDocuments({ status: 'assigned' });
    const inTransit = await Shipment.countDocuments({ status: 'in_transit' });
    const delivered = await Shipment.countDocuments({ status: 'delivered' });
    const cancelled = await Shipment.countDocuments({ status: 'cancelled' });
    const totalVehicles = await Vehicle.countDocuments();
    const availableVehicles = await Vehicle.countDocuments({ status: 'available' });
    const onTripVehicles = await Vehicle.countDocuments({ status: 'on_trip' });

    res.status(200).json({
      success: true,
      data: {
        shipments: {
          total: totalShipments,
          pending,
          assigned,
          in_transit: inTransit,
          delivered,
          cancelled
        },
        vehicles: {
          total: totalVehicles,
          available: availableVehicles,
          on_trip: onTripVehicles
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};