import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g., Mumbai Central Hub
  location: {
    city: { type: String, required: true },
    address: { type: String, required: true },
    lat: { type: Number },
    lng: { type: Number }
  },
  capacity: { type: Number, required: true }, // total capacity in kg or sqft
  currentStock: { type: Number, default: 0 },
  inventory: [
    {
      sku: { type: String, required: true },
      name: { type: String },
      quantity: { type: Number, required: true }
    }
  ],
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active','inactive','full'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('Warehouse', warehouseSchema);