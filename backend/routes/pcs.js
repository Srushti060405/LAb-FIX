
const express = require('express');
const router = express.Router();
const PC = require('../models/PC');

router.get('/', async (req, res) => {
  const pcs = await PC.find();
  res.json(pcs);
});

router.post('/', async (req, res) => {
  const pc = new PC(req.body);
  await pc.save();
  res.json({ message: 'PC added successfully' });
});

module.exports = router;
