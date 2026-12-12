import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: String,
    unique: true
  },
  // ✅ FIX: trackingId add kiya - Frontend isi ko dhoondhta hai
  trackingId: {
    type: String,
    unique: true,
    sparse: true // Purane shipments jisme trackingId nahi hai, wo fail nahi honge
  },
  origin: {
    city: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String }
  },
  destination: {
    city: { type: String, required: true },
    address: { type: String, required: true },
    pincode: { type: String }
  },
  cargo: {
    type: { type: String, required: true },
    weight: { type: Number, required: true },
    description: { type: String }
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    default: null
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in_transit', 'delivered', 'cancelled'],
    default: 'pending'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedAt: { type: Date },
  deliveredAt: { type: Date },
  // ✅ Frontend ke liye - ETA field bhi add kiya, warna ETA me "—" dikhega
  estimatedDelivery: { type: Date },
  currentLocation: {
    city: { type: String },
    coordinates: { type: [Number], default: [77.209, 28.6139] } // [lng, lat]
  },
}, { timestamps: true });

// ✅ FIX: Auto-generate shipmentNumber + trackingId dono
shipmentSchema.pre('save', async function() {
  if (this.isNew) {
    const count = await mongoose.model('Shipment').countDocuments();
    const num = String(count + 1).padStart(4, '0');
    
    // SHP-2026-0001 - Backend ke liye
    if (!this.shipmentNumber) {
      this.shipmentNumber = `SHP-${new Date().getFullYear()}-${num}`;
    }
    // LG-0001 - Frontend ke liye (Overview / Shipments / Live Tracking sab isi ko use karte hain)
    if (!this.trackingId) {
      this.trackingId = `LG-${num}`;
    }
    // ETA default - 3 din baad
    if (!this.estimatedDelivery) {
      const eta = new Date();
      eta.setDate(eta.getDate() + 3);
      this.estimatedDelivery = eta;
    }
  }
});

const Shipment = mongoose.model('Shipment', shipmentSchema);
export default Shipment;