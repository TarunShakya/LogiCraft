import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  licenseNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  phone: {
    type: String,
    required: true,
    match: [/^[0-9]{10}$/, 'Phone must be 10 digits']
  },
  status: {
    type: String,
    enum: ['available', 'on_duty', 'off_duty', 'on_leave'],
    default: 'available'
  },
  experience: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

const Driver = mongoose.model('Driver', driverSchema);
export default Driver;