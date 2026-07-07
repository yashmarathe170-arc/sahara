// routes/contacts.js
// Protected routes for managing trusted emergency contacts

const express = require('express');
const router = express.Router();
const { getContacts, addContact, deleteContact } = require('../controllers/contactsController');
const authMiddleware = require('../middleware/auth');

// All contacts routes require authentication
router.use(authMiddleware);

// GET /api/contacts — Fetch all trusted contacts for the user
router.get('/', getContacts);

// POST /api/contacts — Add a new trusted contact
router.post('/', addContact);

// DELETE /api/contacts/:id — Remove a trusted contact by ID
router.delete('/:id', deleteContact);

module.exports = router;
