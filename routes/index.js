const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const auth = require('./modules/auth');
const tickets = require('./modules/tickets');
const knowledge = require('./modules/knowledge');
const ingestion = require('./modules/ingestion');
const sla = require('./modules/sla');

const router = express.Router();

router.use('/auth', auth);
router.use('/ingest', protect, ingestion);
router.use('/tickets', protect, tickets);
router.use('/knowledge', protect, knowledge);
router.use('/sla', protect, sla);

module.exports = router;







