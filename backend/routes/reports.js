
const express = require('express');
const router = express.Router();
const Report = require('../models/Report');

router.get('/', async (req, res) => {
  const reports = await Report.find();
  res.json(reports);
});

router.post('/', async (req, res) => {
  const report = new Report(req.body);
  await report.save();
  res.json({ message: 'Report submitted successfully' });
});

module.exports = router;
