const express = require('express');
const { ingest } = require('../../controllers/ingestionController');

const router = express.Router();

router.post('/', ingest);

module.exports = router;







