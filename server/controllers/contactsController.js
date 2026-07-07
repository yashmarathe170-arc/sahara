// controllers/contactsController.js
// Full CRUD for trusted emergency contacts

const Contact = require('../models/Contact');

// ─── Get All Contacts ─────────────────────────────────────────────────────────
/**
 * GET /api/contacts
 * Returns all trusted contacts for the authenticated user.
 */
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.userId }).sort({
      isPrimary: -1, // Primary contact first
      contactName: 1,
    });

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error('Get contacts error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching contacts.',
    });
  }
};

// ─── Add Contact ──────────────────────────────────────────────────────────────
/**
 * POST /api/contacts
 * Adds a new trusted contact for the authenticated user.
 */
const addContact = async (req, res) => {
  try {
    const { contactName, relationship, phoneNumber, email, isPrimary } = req.body;

    // Validate required fields
    if (!contactName || !relationship || !phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Contact name, relationship, and phone number are required.',
      });
    }

    // If this contact is marked as primary, unset the previous primary
    if (isPrimary) {
      await Contact.updateMany(
        { userId: req.userId, isPrimary: true },
        { isPrimary: false }
      );
    }

    // Create the new contact
    const newContact = await Contact.create({
      userId: req.userId,
      contactName: contactName.trim(),
      relationship: relationship.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email ? email.trim().toLowerCase() : '',
      isPrimary: isPrimary || false,
    });

    return res.status(201).json({
      success: true,
      message: `${contactName} has been added as a trusted contact.`,
      contact: newContact,
    });
  } catch (error) {
    console.error('Add contact error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error adding contact.',
    });
  }
};

// ─── Delete Contact ───────────────────────────────────────────────────────────
/**
 * DELETE /api/contacts/:id
 * Deletes a specific contact belonging to the authenticated user.
 */
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.userId, // Ensure ownership
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found or you do not have permission to delete it.',
      });
    }

    const contactName = contact.contactName;
    await contact.deleteOne();

    return res.status(200).json({
      success: true,
      message: `${contactName} has been removed from your trusted contacts.`,
    });
  } catch (error) {
    console.error('Delete contact error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting contact.',
    });
  }
};

module.exports = { getContacts, addContact, deleteContact };
