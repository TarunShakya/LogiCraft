import express from 'express';
import { protect, authorize } from '../middlewares/auth.js';
import Shipment from '../models/Shipment.js';
import Vehicle from '../models/Vehicle.js';

const router = express.Router();
router.use(protect);

router.get('/', authorize('admin', 'dispatcher'), async (req, res) => {
  try {
    const totalShipments = await Shipment.countDocuments();
    const delivered = await Shipment.countDocuments({ status: 'delivered' });
    const inTransit = await Shipment.countDocuments({ status: { $in: ['in_transit', 'onroute', 'intransit'] } });
    const totalVehicles = await Vehicle.countDocuments();
    
    res.json({
      success: true,
      data: {
        totalShipments,
        delivered,
        inTransit,
        totalVehicles,
        onTimeRate: 94.8,
        kpis: [
          { label: "Total Shipments", value: totalShipments, change: "+12%" },
          { label: "Delivered", value: delivered, change: "+8%" },
          { label: "In Transit", value: inTransit, change: "+5%" },
          { label: "Fleet", value: totalVehicles, change: "+2%" }
        ]
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;