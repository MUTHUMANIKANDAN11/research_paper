const mongoose = require('mongoose');

const PaperSchema = new mongoose.Schema({
  title: { type: String, required: true },
  abstract: { type: String },
  authors: [{ type: String }],
  filename: { type: String, required: true },
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedReviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['submitted','under_review','reviewed'], default: 'submitted' }
}, { timestamps: true });

module.exports = mongoose.model('Paper', PaperSchema);
