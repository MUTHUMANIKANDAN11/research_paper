const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Paper = require('../models/Paper');
const User = require('../models/User');

// Assign a reviewer to a paper (admin only)
router.post('/papers/:id/assign', auth, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (!requester || requester.role !== 'admin') return res.status(403).json({ msg: 'Admin only' });
    const paper = await Paper.findById(req.params.id);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });
    const { reviewerId } = req.body;
    if (!reviewerId) return res.status(400).json({ msg: 'reviewerId required' });
    // prevent assigning owner or collaborators as reviewer
    if (String(paper.ownerId) === String(reviewerId)) return res.status(400).json({ msg: 'Cannot assign owner as reviewer' });
    if ((paper.collaborators || []).map(String).includes(String(reviewerId))) return res.status(400).json({ msg: 'Cannot assign a collaborator as reviewer' });
    const reviewerUser = await User.findById(reviewerId);
    if (!reviewerUser) return res.status(404).json({ msg: 'Reviewer user not found' });
    if (!paper.assignedReviewers.map(String).includes(String(reviewerId))) {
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

// Get all users (admin only)
router.get('/users', auth, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (!requester || requester.role !== 'admin') return res.status(403).json({ msg: 'Admin only' });
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Assign reviewer by paperId (admin only) - convenience endpoint
router.post('/assign-reviewer', auth, async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    if (!requester || requester.role !== 'admin') return res.status(403).json({ msg: 'Admin only' });
    const { paperId, reviewerId } = req.body;
    if (!paperId || !reviewerId) return res.status(400).json({ msg: 'paperId and reviewerId are required' });
    const paper = await Paper.findById(paperId);
    if (!paper) return res.status(404).json({ msg: 'Paper not found' });
    // prevent assigning owner or collaborators as reviewer
    if (String(paper.ownerId) === String(reviewerId)) return res.status(400).json({ msg: 'Cannot assign owner as reviewer' });
    if ((paper.collaborators || []).map(String).includes(String(reviewerId))) return res.status(400).json({ msg: 'Cannot assign a collaborator as reviewer' });
    const reviewerUser = await User.findById(reviewerId);
    if (!reviewerUser) return res.status(404).json({ msg: 'Reviewer user not found' });
    if (!paper.assignedReviewers.map(String).includes(String(reviewerId))) {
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

module.exports = router;
