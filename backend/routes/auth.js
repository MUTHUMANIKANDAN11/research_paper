const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, department, institution } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: 'Please provide name, email and password' });
    const normalizedEmail = String(email).toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });
    if (user) return res.status(400).json({ msg: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    user = new User({ name, email: normalizedEmail, password: hash, department, institution });
    await user.save();
    const payload = { id: user._id, role: user.role };
    if (!process.env.JWT_SECRET) return res.status(500).json({ msg: 'Server configuration error' });
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    const userSafe = { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, institution: user.institution };
    res.json({ token, user: userSafe });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Please provide email and password' });
    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });
    const payload = { id: user._id, role: user.role };
    if (!process.env.JWT_SECRET) return res.status(500).json({ msg: 'Server configuration error' });
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    const userSafe = { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, institution: user.institution };
    res.json({ token, user: userSafe });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/profile-stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const Paper = require('../models/Paper');
    const Review = require('../models/Review');

    const [uploadedCount, reviewedCount, selectedCount, reviewsGivenCount] = await Promise.all([
      Paper.countDocuments({ ownerId: userId }),
      Paper.countDocuments({ ownerId: userId, status: { $in: ['reviewed', 'accepted', 'rejected'] } }),
      Paper.countDocuments({ ownerId: userId, status: 'accepted' }),
      Review.countDocuments({ reviewerId: userId })
    ]);

    res.json({
      uploadedCount,
      reviewedCount,
      selectedCount,
      reviewsGivenCount
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { name, password, currentPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (name) user.name = name;
    if (password) {
      if (!currentPassword) {
        return res.status(400).json({ msg: 'Current password is required to set a new password' });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ msg: 'Invalid current password' });
      }

      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();

    const userSafe = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      institution: user.institution
    };

    res.json(userSafe);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Search users for collaboration
router.get('/users', auth, async (req, res) => {
  try {
    // Exclude current user
    const users = await User.find({ _id: { $ne: req.user.id } })
      .select('name email')
      .sort('name');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
