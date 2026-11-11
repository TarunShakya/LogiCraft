import express from 'express';
import { createShipment, getShipments, getShipment, assignShipment, updateShipmentStatus, getDashboardStats } from '../controllers/shipment.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

// Stats route
router.get('/stats/dashboard', authorize('admin', 'dispatcher'), getDashboardStats);

router.route('/')
  .get(authorize('admin', 'dispatcher', 'driver'), getShipments)
  .post(authorize('admin', 'dispatcher'), createShipment);

router.get('/:id', authorize('admin', 'dispatcher', 'driver'), getShipment);
router.put('/:id/assign', authorize('admin', 'dispatcher'), assignShipment);
router.put('/:id/status', authorize('admin', 'dispatcher', 'driver'), updateShipmentStatus);

export default router;