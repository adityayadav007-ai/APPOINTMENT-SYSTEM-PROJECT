const express = require('express');
const ContactMessage = require('../models/ContactMessage');

const router = express.Router();

// POST /api/contact  — public, anyone can submit
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email and message are required' });
    }
    const contact = await ContactMessage.create({ name, email, message });
    res.status(201).json({ message: 'Message received. We will get back to you soon!', contact });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
