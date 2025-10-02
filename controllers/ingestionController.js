// Unified ingestion endpoints to accept tickets from chatbot, email parsers, GLPI/Solman webhooks, etc.
const Ticket = require('../models/Ticket');

exports.ingest = async (req, res) => {
  try {
    const { source, payload } = req.body;
    if (!source || !payload) {
      return res.status(400).json({ success: false, message: 'source and payload are required' });
    }

    const normalized = {
      title: payload.title || `Ticket from ${source}`,
      description: payload.description || '',
      category: payload.category || 'Other',
      subcategory: payload.subcategory,
      priority: payload.priority || 'Medium',
      source,
      createdBy: req.user._id,
      tags: payload.tags || []
    };

    const ticket = await Ticket.create(normalized);
    res.status(201).json({ success: true, ticket });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Ingestion failed', error: err.message });
  }
};







