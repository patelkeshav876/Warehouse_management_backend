
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin'), async (req,res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

router.post('/', authenticate, authorize('admin'), async (req,res) => {
  const u = await User.create(req.body);
  res.json(u);
});

router.delete('/:id', authenticate, authorize('admin'), async (req,res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ok:true});
});

module.exports = router;
