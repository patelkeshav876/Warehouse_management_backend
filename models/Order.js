
const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  orderNumber: String,
  items: [{ product: {type: mongoose.Schema.Types.ObjectId, ref: 'Product'}, qty: Number }],
  status: {type: String, enum: ['pending','packed','dispatched','delivered'], default: 'pending'},
  assignedTo: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
  createdAt: {type: Date, default: Date.now},
  updatedAt: Date
});

module.exports = mongoose.model('Order', OrderSchema);
