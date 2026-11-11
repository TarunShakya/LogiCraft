import express from 'express';
import { protect } from '../middlewares/auth.js';
import {
  updateNotifications,
  updatePreferences,
  updateIntegrations,
  updateTwoFA
} from '../controllers/settings.controller.js';

const router = express.Router();
router.use(protect);
router.put('/notifications', updateNotifications);
router.put('/preferences', updatePreferences);
router.put('/integrations', updateIntegrations);
router.put('/2fa', updateTwoFA);
export default router;