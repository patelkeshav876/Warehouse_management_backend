const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['inward', 'outward'],
    required: true
  },
  orderNumber: {
    type: String,
    required: true
  },
  customerName: String,
  productName: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['fulfilled', 'partially_shipped', 'shipped', 'pending', 'cancelled'],
    default: 'pending'
  },
  channel: {
    type: String,
    enum: ['ebay', 'shopify', 'manual', 'excel'],
    default: 'manual'
  },
  warehouseCode: String,
  trackingNumber: String,
  courierService: String,
  invoice: Boolean,
  packed: Boolean,
  shipped: Boolean,
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Transaction', TransactionSchema);
