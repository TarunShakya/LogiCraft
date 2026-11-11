import express from 'express';
import { createWarehouse, getWarehouses, getWarehouse, updateWarehouse } from '../controllers/warehouse.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();
router.use(protect);

router.route('/')
  .get(authorize('admin','dispatcher','driver'), getWarehouses)
  .post(authorize('admin'), createWarehouse);

router.route('/:id')
  .get(authorize('admin','dispatcher','driver'), getWarehouse)
  .put(authorize('admin'), updateWarehouse);

export default router;