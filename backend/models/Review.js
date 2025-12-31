const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  paper: { type: mongoose.Schema.Types.ObjectId, ref: 'Paper', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comments: { type: String },
  rating: { type: Number, min: 0, max: 5 },
}, { timestamps: true });

module.exports = mongoose.model('Review', ReviewSchema);
