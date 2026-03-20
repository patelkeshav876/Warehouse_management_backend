
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: {type: String, unique: true},
  password: String,
  role: {type: String, enum: ['admin','staff','viewer'], default: 'staff'},
  createdAt: {type: Date, default: Date.now}
});

module.exports = mongoose.model('User', UserSchema);
