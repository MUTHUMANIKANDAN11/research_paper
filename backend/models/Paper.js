const mongoose = require('mongoose');

const PaperSchema = new mongoose.Schema({
  title: { type: String, required: true },
  abstract: { type: String },
  keywords: [{ type: String }],
  domain: { type: String },
  pdfUrl: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedReviewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['submitted', 'under_review', 'reviewed', 'accepted', 'rejected'], default: 'submitted' }
}, { timestamps: true });

module.exports = mongoose.model('Paper', PaperSchema);
