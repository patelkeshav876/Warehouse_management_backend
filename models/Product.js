
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  sku: {type: String, index: true},
  name: String,
  description: String,
  quantity: {type: Number, default: 0},
  minStock: {type: Number, default: 0},
  maxStock: {type: Number, default: 999999},
  location: String,
  barcode: String,
  createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model('Product', ProductSchema);
