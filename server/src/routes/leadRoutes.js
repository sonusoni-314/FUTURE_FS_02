const express = require('express');
const Lead = require('../models/Lead');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/public', async (req, res) => {
  const { name, email, source } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  try {
    const lead = await Lead.create({ name, email, source });
    return res.status(201).json(lead);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create lead.' });
  }
});

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    return res.json(leads);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch leads.' });
  }
});

router.post('/', async (req, res) => {
  const { name, email, source } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }

  try {
    const lead = await Lead.create({ name, email, source });
    return res.status(201).json(lead);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create lead.' });
  }
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;

  if (!status || !['new', 'contacted', 'converted'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value.' });
  }

  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    lead.status = status;
    await lead.save();

    return res.json(lead);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update lead status.' });
  }
});

router.post('/:id/notes', async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ message: 'Note text is required.' });
  }

  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found.' });
    }

    lead.notes.push({ text, createdBy: req.admin.name });
    await lead.save();

    return res.json(lead);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add note.' });
  }
});

module.exports = router;
