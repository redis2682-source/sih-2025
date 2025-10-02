const Ticket = require('../models/Ticket');
const Team = require('../models/Team');
const blockchain = require('../config/blockchain');

exports.createTicket = async (req, res) => {
  try {
    const payload = { ...req.body, createdBy: req.user._id };
    const ticket = await Ticket.create(payload);


    const priorityMap = { Low: 0, Medium: 1, High: 2, Critical: 3 };
    blockchain.createSLAContract(ticket.ticketNumber, priorityMap[ticket.priority], ticket.sla.slaMinutes).catch(() => {});

    res.status(201).json({ success: true, ticket });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Create ticket failed', error: err.message });
  }
};

exports.getTickets = async (req, res) => {
  const tickets = await Ticket.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: tickets.length, tickets });
};

exports.getTicket = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate('createdBy assignedTo team');
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  res.status(200).json({ success: true, ticket });
};

exports.updateTicket = async (req, res) => {
  const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  res.status(200).json({ success: true, ticket });
};

exports.deleteTicket = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  if (String(ticket.createdBy) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }
  await ticket.deleteOne();
  res.status(200).json({ success: true, message: 'Ticket deleted' });
};

exports.addComment = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  await ticket.addComment(req.user._id, req.body.content, !!req.body.isInternal);
  res.status(200).json({ success: true, ticket });
};

exports.assignTicket = async (req, res) => {
  const { assignedTo, teamId } = req.body;
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  await ticket.assignTicket(assignedTo, teamId);
  res.status(200).json({ success: true, ticket });
};

exports.escalateIfViolated = async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
  const violated = ticket.checkSLAViolation();
  if (violated) {
    await ticket.escalateTicket();
    blockchain.escalateTicket(ticket.ticketNumber).catch(() => {});
  }
  res.status(200).json({ success: true, violated, ticket });
};

exports.getSLAOnChain = async (req, res) => {
  try {
    const details = await blockchain.getSLADetails(req.params.ticketNumber);
    res.status(200).json({ success: true, details });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Blockchain read failed', error: err.message });
  }
};







