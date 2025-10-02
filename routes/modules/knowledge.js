const express = require('express');
const ctrl = require('../../controllers/knowledgeController');

const router = express.Router();

router.post('/', ctrl.createArticle);
router.get('/', ctrl.getArticles);
router.get('/:id', ctrl.getArticle);
router.put('/:id', ctrl.updateArticle);

module.exports = router;







