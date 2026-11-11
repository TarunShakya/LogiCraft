import express from 'express';
import { createDriver, getDrivers, getDriver, updateDriver, deleteDriver } from '../controllers/driver.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// All routes protected
router.use(protect);

router.route('/')
  .get(authorize('admin', 'dispatcher', 'driver'), getDrivers)
  .post(authorize('admin'), createDriver);

router.route('/:id')
  .get(authorize('admin', 'dispatcher', 'driver'), getDriver)
  .put(authorize('admin'), updateDriver)
  .delete(authorize('admin'), deleteDriver);

export default router;