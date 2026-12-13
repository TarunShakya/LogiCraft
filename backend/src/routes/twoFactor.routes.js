import express from "express";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import User from "../models/User.js";
import { protect as auth } from "../middlewares/auth.js";

const router = express.Router();

// ✅ QR + Secret banao
router.post("/2fa/setup", auth, async (req, res) => {
  try {
    const secret = speakeasy.generateSecret({ name: `LogiCraft (${req.user.email})` });
    await User.findByIdAndUpdate(req.user.id, { twoFactorTempSecret: secret.base32 });
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url);
    res.json({ success: true, secret: secret.base32, qrCodeUrl });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ✅ Code verify karke 2FA ON karo
router.post("/2fa/verify", auth, async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findById(req.user.id).select("+twoFactorTempSecret");
    const verified = speakeasy.totp.verify({ secret: user.twoFactorTempSecret, encoding: "base32", token, window: 1 });
    if (!verified) return res.status(400).json({ success: false, message: "Galat code! Dobara try karo." });
    user.twoFactorEnabled = true;
    user.twoFactorSecret = user.twoFactorTempSecret;
    user.twoFactorTempSecret = undefined;
    await user.save();
    res.json({ success: true, message: "2FA Enabled!" });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ✅ 2FA OFF karo
router.post("/2fa/disable", auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { twoFactorEnabled: false, twoFactorSecret: undefined, twoFactorTempSecret: undefined });
    res.json({ success: true, message: "2FA Disabled!" });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

export default router;