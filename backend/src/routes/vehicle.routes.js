import express from 'express';
import { createVehicle, getVehicles, getVehicle, updateVehicle, deleteVehicle } from '../controllers/vehicle.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// All routes protected
router.use(protect);

router.route('/')
  .get(authorize('admin', 'dispatcher', 'driver'), getVehicles)
  .post(authorize('admin'), createVehicle);

router.route('/:id')
  .get(authorize('admin', 'dispatcher', 'driver'), getVehicle)
  .put(authorize('admin'), updateVehicle)
  .delete(authorize('admin'), deleteVehicle);

export default router;