const mongoose = require('mongoose');
const InwardSchema = new mongoose.Schema({
  material: String,
  warehouse: String,
  quantity: Number,
  date: { type: Date, default: Date.now }
});
const Inward = mongoose.model('Inward', InwardSchema);