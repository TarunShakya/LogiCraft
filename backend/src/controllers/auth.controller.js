import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';
import crypto from "crypto";
import { sendResetEmail } from "../utils/sendEmail.js";

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      });
    }

    // ✅ NEW - Role Choice - Koi Default Nahi!
    const allowedRoles = ['dispatcher', 'driver', 'viewer'];
    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role select karo - Dispatcher / Driver / User!'
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }
  
    // ✅ NEW - Pending me jayega, Token nahi milega!
    const user = await User.create({
      name,
      email,
      password,
      role,
      isApproved: false,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: '✅ Register ho gaya! Admin ke Approval ka wait karo, phir Login kar paoge!',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // ✅ NEW - Admin Approval Check!
    if (user.status === "rejected") {
      return res.status(403).json({
        success: false,
        message: '❌ Admin ne tumhara Account Reject kar diya hai!'
      });
    }

    if (!user.isApproved || user.status === "pending") {
      return res.status(403).json({
        success: false,
        message: '⏳ Admin approval pending hai! Admin Approve karega tabhi Login hoga.'
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        isActive: req.user.isActive
      }
    }
  });
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: { users } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ NEW - Pending Users - Sirf Admin ke liye!
export const getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ status: "pending" }).select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ NEW - Approve User - Sirf Admin!
export const approveUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true, status: "approved", approvedBy: req.user._id, approvedAt: new Date() },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: '✅ User Approved!', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ NEW - Reject User - Sirf Admin!
export const rejectUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: false, status: "rejected" },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: '❌ User Rejected!', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update Password
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (name) user.name = name;
    if (email) user.email = email;
    await user.save();
    console.log(`✅ Profile updated for: ${user.email}`);
    res.status(200).json({ 
      success: true, 
      data: { 
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email, 
          role: user.role 
        } 
      } 
    });
  } catch (error) {
    console.error("Update me error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email chahiye!" });

    const user = await User.findOne({ email });
    if (!user) return res.json({ success: true, message: "Agar email registered hai toh reset link bhej diya hai." });

    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    await sendResetEmail(email, resetLink);

    res.json({ success: true, message: "Reset link email pe bhej diya hai. Inbox / Spam check karo!" });
  } catch (e) {
    console.log("Forgot Password Error:", e.message);
    res.status(500).json({ success: false, message: "Email bhejne me fail: " + e.message });
  }
};

// ✅ POST /api/auth/reset-password/:token
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: "Password kam se kam 6 character ka hona chahiye!" });

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ success: false, message: "Link invalid ya expire ho gaya hai. Dobara Forgot Password karo." });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: "Password reset ho gaya! Ab login karo." });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// ✅ NEW - Role Change - Sirf Admin!
export const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['admin', 'dispatcher', 'driver', 'viewer'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Galat Role hai!' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, message: '✅ Role badal gaya!', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};