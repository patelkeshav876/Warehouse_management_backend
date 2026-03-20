
const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  title: String,
  filters: Object,
  generatedAt: {type: Date, default: Date.now},
  dataSnapshot: Object
});

module.exports = mongoose.model('Report', ReportSchema);
