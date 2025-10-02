const KnowledgeBase = require('../models/KnowledgeBase');

exports.createArticle = async (req, res) => {
  try {
    const article = await KnowledgeBase.create({ ...req.body, author: req.user._id });
    res.status(201).json({ success: true, article });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Create article failed', error: err.message });
  }
};

exports.updateArticle = async (req, res) => {
  try {
    const article = await KnowledgeBase.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
    res.status(200).json({ success: true, article });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Update failed', error: err.message });
  }
};

exports.getArticle = async (req, res) => {
  const article = await KnowledgeBase.findById(req.params.id).populate('author', 'name email');
  if (!article) return res.status(404).json({ success: false, message: 'Article not found' });
  res.status(200).json({ success: true, article });
};

exports.getArticles = async (req, res) => {
  const { q, category } = req.query;
  if (q) {
    const results = await KnowledgeBase.searchArticles(q, { category });
    return res.status(200).json({ success: true, count: results.length, articles: results });
  }
  const articles = await KnowledgeBase.find({ status: 'published', isPublic: true }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: articles.length, articles });
};







