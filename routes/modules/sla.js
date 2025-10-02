const express = require('express');
const blockchain = require('../../config/blockchain');

const router = express.Router();

router.get('/status', async (req, res) => {
  try {
    const status = await blockchain.getNetworkStatus();
    res.status(200).json({ success: true, status });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Blockchain status failed', error: err.message });
  }
});

router.get('/violated', async (req, res) => {
  try {
    const tickets = await blockchain.getViolatedTickets();
    res.status(200).json({ success: true, tickets });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed', error: err.message });
  }
});

module.exports = router;







