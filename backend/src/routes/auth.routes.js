import express from 'express';
import { updateMe, updatePassword,getAllUsers,register, login, getMe } from '../controllers/auth.controller.js';
import { protect,authorize } from '../middlewares/auth.js';
import { forgotPassword, resetPassword } from "../controllers/auth.controller.js";


const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe); // Protected route
router.put('/me', protect, updateMe);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.put('/update-password', protect, updatePassword);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
export default router;