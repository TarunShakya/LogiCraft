import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: String,
    unique: true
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
  deliveredAt: { type: Date }
}, { timestamps: true });

// Auto-generate shipment number: SHP-YYYY-XXX
shipmentSchema.pre('save', async function() {
  if (this.isNew) {
    const count = await mongoose.model('Shipment').countDocuments();
    this.shipmentNumber = `SHP-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
});

const Shipment = mongoose.model('Shipment', shipmentSchema);
export default Shipment;