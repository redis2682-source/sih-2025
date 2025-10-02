const mongoose = require('mongoose');

const knowledgeBaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [500, 'Summary cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Hardware', 'Software', 'Network', 'Email', 'VPN', 'Password Reset',
      'Access Request', 'System Issue', 'Application Support', 'Troubleshooting',
      'FAQ', 'Policy', 'Procedure', 'Other'
    ]
  },
  subcategory: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  keywords: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 5
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  reviewers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    comments: String,
    reviewedAt: Date
  }],
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'approved', 'published', 'archived', 'rejected'],
    default: 'draft'
  },
  version: {
    type: Number,
    default: 1
  },
  attachments: [{
    filename: String,
    originalName: String,
    path: String,
    size: Number,
    mimeType: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  relatedArticles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'KnowledgeBase'
  }],
  usage: {
    views: {
      type: Number,
      default: 0
    },
    helpful: {
      type: Number,
      default: 0
    },
    notHelpful: {
      type: Number,
      default: 0
    },
    lastViewed: Date
  },
  feedback: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    isHelpful: Boolean,
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  searchScore: {
    type: Number,
    default: 0
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  accessLevel: {
    type: String,
    enum: ['public', 'internal', 'restricted'],
    default: 'public'
  },
  expiryDate: {
    type: Date
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updateHistory: [{
    version: Number,
    changes: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
knowledgeBaseSchema.index({ title: 'text', content: 'text', summary: 'text' });
knowledgeBaseSchema.index({ category: 1 });
knowledgeBaseSchema.index({ subcategory: 1 });
knowledgeBaseSchema.index({ tags: 1 });
knowledgeBaseSchema.index({ keywords: 1 });
knowledgeBaseSchema.index({ status: 1 });
knowledgeBaseSchema.index({ author: 1 });
knowledgeBaseSchema.index({ isPublic: 1 });
knowledgeBaseSchema.index({ accessLevel: 1 });
knowledgeBaseSchema.index({ createdAt: -1 });
knowledgeBaseSchema.index({ 'usage.views': -1 });

// Virtual for helpfulness percentage
knowledgeBaseSchema.virtual('helpfulnessPercentage').get(function() {
  const total = this.usage.helpful + this.usage.notHelpful;
  return total > 0 ? (this.usage.helpful / total) * 100 : 0;
});

// Virtual for average rating
knowledgeBaseSchema.virtual('averageRating').get(function() {
  if (this.feedback.length === 0) return 0;
  const sum = this.feedback.reduce((acc, fb) => acc + fb.rating, 0);
  return sum / this.feedback.length;
});

// Virtual for is expired
knowledgeBaseSchema.virtual('isExpired').get(function() {
  return this.expiryDate && new Date() > this.expiryDate;
});

// Pre-save middleware to update lastUpdated
knowledgeBaseSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.lastUpdated = new Date();
  }
  next();
});

// Method to increment views
knowledgeBaseSchema.methods.incrementViews = function() {
  this.usage.views += 1;
  this.usage.lastViewed = new Date();
  return this.save();
};

// Method to add feedback
knowledgeBaseSchema.methods.addFeedback = function(userId, rating, comment, isHelpful) {
  this.feedback.push({
    user: userId,
    rating,
    comment,
    isHelpful,
    submittedAt: new Date()
  });
  
  if (isHelpful) {
    this.usage.helpful += 1;
  } else {
    this.usage.notHelpful += 1;
  }
  
  return this.save();
};

// Method to approve article
knowledgeBaseSchema.methods.approve = function(userId, comments) {
  this.status = 'approved';
  this.reviewers.push({
    user: userId,
    status: 'approved',
    comments,
    reviewedAt: new Date()
  });
  return this.save();
};

// Method to reject article
knowledgeBaseSchema.methods.reject = function(userId, comments) {
  this.status = 'rejected';
  this.reviewers.push({
    user: userId,
    status: 'rejected',
    comments,
    reviewedAt: new Date()
  });
  return this.save();
};

// Method to publish article
knowledgeBaseSchema.methods.publish = function() {
  this.status = 'published';
  return this.save();
};

// Method to archive article
knowledgeBaseSchema.methods.archive = function() {
  this.status = 'archived';
  return this.save();
};

// Method to create new version
knowledgeBaseSchema.methods.createNewVersion = function(updatedBy, changes) {
  this.updateHistory.push({
    version: this.version,
    changes,
    updatedBy,
    updatedAt: new Date()
  });
  
  this.version += 1;
  this.status = 'draft';
  return this.save();
};

// Method to add related article
knowledgeBaseSchema.methods.addRelatedArticle = function(articleId) {
  if (!this.relatedArticles.includes(articleId)) {
    this.relatedArticles.push(articleId);
  }
  return this.save();
};

// Method to remove related article
knowledgeBaseSchema.methods.removeRelatedArticle = function(articleId) {
  this.relatedArticles = this.relatedArticles.filter(id => id.toString() !== articleId.toString());
  return this.save();
};

// Static method to search articles
knowledgeBaseSchema.statics.searchArticles = function(query, filters = {}) {
  const searchQuery = {
    $and: [
      { status: 'published' },
      { isPublic: true },
      {
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { content: { $regex: query, $options: 'i' } },
          { summary: { $regex: query, $options: 'i' } },
          { tags: { $in: [new RegExp(query, 'i')] } },
          { keywords: { $in: [new RegExp(query, 'i')] } }
        ]
      }
    ]
  };

  // Apply additional filters
  if (filters.category) {
    searchQuery.$and.push({ category: filters.category });
  }
  if (filters.difficulty) {
    searchQuery.$and.push({ difficulty: filters.difficulty });
  }
  if (filters.tags && filters.tags.length > 0) {
    searchQuery.$and.push({ tags: { $in: filters.tags } });
  }

  return this.find(searchQuery)
    .populate('author', 'name email')
    .sort({ 'usage.views': -1, createdAt: -1 });
};

// Static method to get popular articles
knowledgeBaseSchema.statics.getPopularArticles = function(limit = 10) {
  return this.find({ status: 'published', isPublic: true })
    .populate('author', 'name email')
    .sort({ 'usage.views': -1 })
    .limit(limit);
};

// Static method to get articles by category
knowledgeBaseSchema.statics.getByCategory = function(category) {
  return this.find({ category, status: 'published', isPublic: true })
    .populate('author', 'name email')
    .sort({ createdAt: -1 });
};

// Static method to get pending reviews
knowledgeBaseSchema.statics.getPendingReviews = function() {
  return this.find({ status: 'pending_review' })
    .populate('author', 'name email')
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('KnowledgeBase', knowledgeBaseSchema);





