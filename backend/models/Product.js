const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Product', 'Service'], required: true, default: 'Service' },
  price: { type: Number, required: true, default: 0.00 },
  cost: { type: Number, default: 0.00 },
  description: { type: String, default: null },
  deleted_at: { type: Date, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Product', productSchema);