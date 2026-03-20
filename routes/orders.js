const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// create order
router.post('/', auth, async (req,res) => {
  const order = await Order.create(req.body);
  res.json(order);
});

// list
router.get('/', auth, async (req,res) => {
  const list = await Order.find().populate('items.product').populate('assignedTo');
  res.json(list);
});

// update status
router.put('/:id/status', auth, async (req,res) => {
  const {status} = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, {status, updatedAt:new Date()}, {new:true});
  res.json(order);
});

module.exports = router;
