import Shipment from '../models/Shipment.js';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import mongoose from 'mongoose';
import { createNotification } from "./notification.controller.js";

const statusFlow = {
  pending: ['assigned', 'cancelled'],
  assigned: ['in_transit', 'cancelled'],
  in_transit: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: []
};

const emitUpdate = (req, event, data) => {
  const io = req.app.get("io");
  if (io) io.emit(event, data);
};

// ✅ Redis Helper
const getRedis = (req) => {
  try { return req.app.get("redis"); } catch { return null; }
};

// ✅ Cache Saaf Karo
const clearShipmentCache = async (req) => {
  const redis = getRedis(req);
  if (!redis) return;
  try {
    await redis.del("dashboard:stats");
    const keys = await redis.keys("shipments:*");
    if (keys.length > 0) await redis.del(keys);
  } catch (e) { console.log("Cache clear fail:", e.message); }
};

const getAssignedDriverId = (s) => String(s.driver?._id || s.driver || s.assignedDriver?._id || s.assignedDriver || "");

const isOwnShipment = (shipment, user) => {
  const myId = String(user._id || user.id || "");
  const myDriverId = String(user.driverId || user.driverProfile || "");
  const assigned = getAssignedDriverId(shipment);
  return assigned === myId || (myDriverId && assigned === myDriverId);
};

export const createShipment = async (req, res) => {
  try {
    const cargo = {
      weight: req.body.cargo?.weight || req.body.weight || 0,
      type: req.body.cargo?.type || req.body.type || req.body.cargoType || "General",
      description: req.body.cargo?.description || req.body.description || "",
    };
    const shipment = await Shipment.create({
      ...req.body,
      cargo,
      createdBy: req.user._id
    });
    emitUpdate(req, "shipment:created", shipment);
    await createNotification(req, { title: "New Shipment Created", message: `Shipment ${shipment._id?.toString().slice(-6)} created`, type: "shipment", link: "/shipments" });
    await clearShipmentCache(req);
    res.status(201).json({ success: true, data: { shipment } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getShipments = async (req, res) => {
  try {
    const { status, city } = req.query;
    let filter = {};
    if (status) filter.status = status;
    if (city) filter['destination.city'] = city;

    if (req.user.role === "driver") {
      filter.$or = [
        { driver: req.user._id },
        { assignedDriver: req.user._id },
        ...(req.user.driverId ? [{ driver: req.user.driverId }, { assignedDriver: req.user.driverId }] : []),
      ];
    }

    const redis = getRedis(req);
    const cacheKey = `shipments:${req.user.role}:${req.user._id}:${status || "all"}:${city || "all"}`;
    if (redis) {
      try {
        const cached = await redis.get(cacheKey);
        if (cached) {
          console.log("⚡ Shipments Redis se aaye - Fast!");
          return res.status(200).json(JSON.parse(cached));
        }
      } catch {}
    }

    const shipments = await Shipment.find(filter)
      .populate('vehicle', 'vehicleNumber type status')
      .populate('driver', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    const response = { success: true, count: shipments.length, data: { shipments } };

    if (redis) {
      try { await redis.setEx(cacheKey, 60, JSON.stringify(response)); } catch {}
    }

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getShipment = async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('vehicle')
      .populate('driver', 'name email role')
      .populate('createdBy', 'name email');
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    if (req.user.role === "driver" && !isOwnShipment(shipment, req.user)) {
      return res.status(403).json({ success: false, message: 'Access Denied: Ye shipment tumhari nahi hai' });
    }

    res.status(200).json({ success: true, data: { shipment } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignShipment = async (req, res) => {
  try {
    const driverId = req.body.driverId || req.body.driver || req.body.assignedDriver;
    const vehicleId = req.body.vehicleId || req.body.vehicle || req.body.assignedVehicle;

    if (!driverId) return res.status(400).json({ success: false, message: 'Driver is required' });

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    if (shipment.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Cannot assign shipment with status ${shipment.status}` });
    }
    if (shipment.status === 'delivered') {
      return res.status(400).json({ success: false, message: 'Delivered shipment ko re-assign nahi kar sakte' });
    }

    const driverDoc = await Driver.findById(driverId).catch(() => null);
    if (!driverDoc) return res.status(400).json({ success: false, message: 'Driver not found' });

    let vehicle = null;
    if (vehicleId) {
      vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) return res.status(400).json({ success: false, message: 'Vehicle not found' });
      if (vehicle.status !== 'available') {
        return res.status(400).json({ success: false, message: 'Vehicle not available' });
      }
    }

    shipment.vehicle = vehicleId || shipment.vehicle || undefined;
    shipment.assignedVehicle = vehicleId || shipment.assignedVehicle || undefined;
    shipment.driver = driverId;
    shipment.assignedDriver = driverId;
    shipment.status = 'assigned';
    shipment.assignedAt = new Date();
    await shipment.save();

    if (vehicle) {
      vehicle.status = 'on_trip';
      vehicle.currentDriver = driverId;
      await vehicle.save();
    }

    const updated = await Shipment.findById(shipment._id).populate('vehicle driver');
    emitUpdate(req, "shipment:update", updated);
    await createNotification(req, { title: "Shipment Assigned", message: `Shipment ${updated._id?.toString().slice(-6)} assigned to ${driverDoc.name}`, type: "shipment", link: "/shipments" });
    await clearShipmentCache(req);
    res.status(200).json({ success: true, message: 'Shipment assigned', data: { shipment: updated } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateShipmentStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid Shipment ID format' });
    }
    const { status } = req.body;
    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

    if (req.user.role === "driver" && !isOwnShipment(shipment, req.user)) {
      return res.status(403).json({ success: false, message: 'Access Denied: Ye shipment tumhari nahi hai' });
    }
    if (req.user.role === "driver" && status === "cancelled") {
      return res.status(403).json({ success: false, message: 'Access Denied: Driver shipment cancel nahi kar sakta' });
    }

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
    emitUpdate(req, "shipment:update", shipment);
    await createNotification(req, { title: "Shipment Status Updated", message: `Shipment ${shipment._id?.toString().slice(-6)} → ${status}`, type: "shipment", link: "/shipments" });
    await clearShipmentCache(req);
    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: { shipment } });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const redis = getRedis(req);
    if (redis) {
      try {
        const cached = await redis.get("dashboard:stats");
        if (cached) {
          console.log("⚡ Dashboard Redis se aaya - Fast!");
          return res.status(200).json(JSON.parse(cached));
        }
      } catch {}
    }

    const totalShipments = await Shipment.countDocuments();
    const pending = await Shipment.countDocuments({ status: 'pending' });
    const assigned = await Shipment.countDocuments({ status: 'assigned' });
    const inTransit = await Shipment.countDocuments({ status: 'in_transit' });
    const delivered = await Shipment.countDocuments({ status: 'delivered' });
    const cancelled = await Shipment.countDocuments({ status: 'cancelled' });
    const totalVehicles = await Vehicle.countDocuments();
    const availableVehicles = await Vehicle.countDocuments({ status: 'available' });
    const onTripVehicles = await Vehicle.countDocuments({ status: 'on_trip' });

    const response = {
      success: true,
      data: {
        shipments: { total: totalShipments, pending, assigned, in_transit: inTransit, delivered, cancelled },
        vehicles: { total: totalVehicles, available: availableVehicles, on_trip: onTripVehicles }
      }
    };

    if (redis) {
      try { await redis.setEx("dashboard:stats", 60, JSON.stringify(response)); } catch {}
    }

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};