import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["admin", "dispatcher", "driver", "viewer"],
      required: [true, "Role select karo!"],
      // ✅ default HATA DIYA - Koi Default Nahi!
    },
    // ✅ NEW - Admin Approval!
    isApproved: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    notifications: {
      delays: { type: Boolean, default: true },
      delivered: { type: Boolean, default: true },
      maintenance: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      weekly: { type: Boolean, default: false },
    },
    preferences: {
      language: { type: String, default: "English" },
      timezone: { type: String, default: "IST (UTC+5:30)" },
      dateFormat: { type: String, default: "DD/MM/YYYY" },
      unit: { type: String, default: "km" },
    },
    integrations: {
      maps: { type: Boolean, default: true },
      slack: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
      zapier: { type: Boolean, default: false },
    },
    twoFAEnabled: { type: Boolean, default: false },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    twoFactorTempSecret: { type: String, select: false },
  },
  {
    timestamps: true,
  },
);

// Password ko save karne se pehle hash karo - Pre-save hook
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;