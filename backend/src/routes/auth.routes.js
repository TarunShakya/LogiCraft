import express from 'express';
import { updateMe, updatePassword, getAllUsers, register, login, getMe, getPendingUsers, approveUser, rejectUser, updateUserRole } from '../controllers/auth.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { forgotPassword, resetPassword } from "../controllers/auth.controller.js";

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.get('/users', protect, authorize('admin'), getAllUsers);

// ✅ NEW - Admin Approval Routes - Sirf Admin!
router.get('/users/pending', protect, authorize('admin'), getPendingUsers);
router.put('/users/:id/approve', protect, authorize('admin'), approveUser);
router.put('/users/:id/reject', protect, authorize('admin'), rejectUser);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole); // ✅ NEW - Role Change!

router.put('/update-password', protect, updatePassword);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
export default router;