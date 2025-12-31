const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const Paper = require('../models/Paper');
const Review = require('../models/Review');
const User = require('../models/User');

const uploadDir = path.join(process.cwd(), 'backend', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '-' + file.originalname);
  }
});

function fileFilter(req, file, cb) {
  if (file.mimetype === 'application/pdf') cb(null, true);
  else cb(new Error('Only PDFs are allowed'), false);
}

const upload = multer({ storage, fileFilter });

// Upload a paper
router.post('/upload', auth, upload.single('paper'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ msg: 'PDF file required' });
    const { title, abstract, authors } = req.body;
    const paper = new Paper({
      title: title || req.file.originalname,
      abstract: abstract || '',
      authors: authors ? authors.split(';').map(s => s.trim()) : [],
      filename: `/uploads/${req.file.filename}`,
      uploader: req.user.id
    });
    await paper.save();
    res.json(paper);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get my uploaded papers
router.get('/my', auth, async (req, res) => {
  try {
    const papers = await Paper.find({ uploader: req.user.id });
    res.json(papers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get papers assigned to me for review
router.get('/assigned', auth, async (req, res) => {
  try {
    const papers = await Paper.find({ assignedReviewers: req.user.id });
    res.json(papers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Admin: assign reviewer
router.post('/:id/assign', auth, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (!requester || requester.role !== 'admin') return res.status(403).json({ msg: 'Admin only' });
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });
    const { reviewerId } = req.body;
    if (!reviewerId) return res.status(400).json({ msg: 'reviewerId required' });
    if (!paper.assignedReviewers.includes(reviewerId)) {
      paper.assignedReviewers.push(reviewerId);
      paper.status = 'under_review';
      await paper.save();
    }
    res.json(paper);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Submit a review for a paper
router.post('/:id/review', auth, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });
    const isAssigned = paper.assignedReviewers.map(String).includes(String(req.user.id));
    if (!isAssigned) return res.status(403).json({ msg: 'Not assigned to review this paper' });
    const { comments, rating } = req.body;
    const review = new Review({ paper: paper._id, reviewer: req.user.id, comments, rating });
    await review.save();
    // attach review to paper (optional)
    const reviews = await Review.find({ paper: paper._id });
    if (reviews.length > 0) paper.status = 'reviewed';
    await paper.save();
    res.json(review);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
