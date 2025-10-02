const express = require('express');
const ctrl = require('../../controllers/ticketController');

const router = express.Router();

router.post('/', ctrl.createTicket);
router.get('/', ctrl.getTickets);
router.get('/:id', ctrl.getTicket);
router.put('/:id', ctrl.updateTicket);
router.delete('/:id', ctrl.deleteTicket);
router.post('/:id/comments', ctrl.addComment);
router.post('/:id/assign', ctrl.assignTicket);
router.post('/:id/escalate-if-violated', ctrl.escalateIfViolated);
router.get('/onchain/:ticketNumber', ctrl.getSLAOnChain);

module.exports = router;







