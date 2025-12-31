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
    const { title, abstract, keywords, domain } = req.body;
    const paper = new Paper({
      title: title || req.file.originalname,
      abstract: abstract || '',
      keywords: keywords ? keywords.split(';').map(s => s.trim()) : [],
      domain: domain || '',
      pdfUrl: `/uploads/${req.file.filename}`,
      authorId: req.user.id
    });
    await paper.save();
    res.json(paper);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get all approved papers (public)
router.get('/approved', async (req, res) => {
  try {
    const papers = await Paper.find({ status: 'accepted' }).sort({ createdAt: -1 });
    res.json(papers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get all papers (public)
router.get('/', async (req, res) => {
  try {
    const papers = await Paper.find().sort({ createdAt: -1 }).populate('authorId', '-password');
    res.json(papers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get my uploaded papers
router.get('/my', auth, async (req, res) => {
  try {
    const papers = await Paper.find({ authorId: req.user.id });
    res.json(papers);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Get papers assigned to me for review (not implemented yet)
router.get('/assigned', auth, async (req, res) => {
  return res.status(501).json({ msg: 'Assignment/review workflow not implemented yet' });
});

// Admin: assign reviewer (not implemented yet)
router.post('/:id/assign', auth, async (req, res) => {
  return res.status(501).json({ msg: 'Assignment API not implemented yet' });
});

// Submit a review for a paper (not implemented yet)
router.post('/:id/review', auth, async (req, res) => {
  return res.status(501).json({ msg: 'Review submission not implemented yet' });
});

// Get single paper by id (public)
router.get('/:id', async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id).populate('authorId', '-password');
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });
    res.json(paper);
  } catch (err) {
    console.error(err);
    if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Paper not found' });
    res.status(500).send('Server error');
  }
});

module.exports = router;
