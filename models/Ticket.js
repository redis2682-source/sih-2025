const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Ticket title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Ticket description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Hardware', 'Software', 'Network', 'Email', 'VPN', 'Password Reset',
      'Access Request', 'System Issue', 'Application Support', 'Other'
    ]
  },
  subcategory: {
    type: String,
    trim: true
  },
  priority: {
    type: String,
    required: [true, 'Priority is required'],
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Pending User', 'Pending Vendor', 'Resolved', 'Closed', 'Cancelled'],
    default: 'Open'
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
    enum: ['Chatbot', 'Email', 'GLPI', 'Solman', 'Web Portal', 'Mobile App', 'Phone', 'Other']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by user is required']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  sla: {
    expectedResolution: {
      type: Date
    },
    actualResolution: {
      type: Date
    },
    slaMinutes: {
      type: Number,
      default: 480 // 8 hours default
    },
    isViolated: {
      type: Boolean,
      default: false
    },
    violatedAt: {
      type: Date
    },
    escalated: {
      type: Boolean,
      default: false
    },
    escalatedAt: {
      type: Date
    },
    escalationLevel: {
      type: Number,
      default: 0
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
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
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    isInternal: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  resolution: {
    summary: String,
    steps: [String],
    rootCause: String,
    preventiveMeasures: [String],
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    resolvedAt: Date
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  externalReferences: [{
    platform: {
      type: String,
      enum: ['GLPI', 'Solman', 'Email', 'Other']
    },
    referenceId: String,
    url: String
  }],
  aiAnalysis: {
    classification: {
      confidence: Number,
      category: String,
      subcategory: String,
      priority: String
    },
    sentiment: {
      score: Number,
      label: String
    },
    keywords: [String],
    suggestedSolutions: [String],
    similarTickets: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket'
    }]
  },
  notifications: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push', 'in_app']
    },
    sent: {
      type: Boolean,
      default: false
    },
    sentAt: Date,
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


ticketSchema.index({ ticketNumber: 1 });
ticketSchema.index({ createdBy: 1 });
ticketSchema.index({ assignedTo: 1 });
ticketSchema.index({ status: 1 });
ticketSchema.index({ priority: 1 });
ticketSchema.index({ category: 1 });
ticketSchema.index({ createdAt: -1 });
ticketSchema.index({ 'sla.expectedResolution': 1 });
ticketSchema.index({ 'sla.isViolated': 1 });

ticketSchema.index({ status: 1, priority: 1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ category: 1, status: 1 });


ticketSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text'
});


ticketSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});


ticketSchema.virtual('slaStatus').get(function() {
  if (this.status === 'Resolved' || this.status === 'Closed') {
    return 'completed';
  }
  if (this.sla.isViolated) {
    return 'violated';
  }
  if (this.sla.expectedResolution && new Date() > this.sla.expectedResolution) {
    return 'overdue';
  }
  return 'on_track';
});


ticketSchema.virtual('responseTime').get(function() {
  if (this.comments.length > 0) {
    const firstComment = this.comments[0];
    return Math.floor((firstComment.createdAt - this.createdAt) / (1000 * 60));
  }
  return null;
});


ticketSchema.pre('save', async function(next) {
  if (this.isNew && !this.ticketNumber) {
    const count = await mongoose.model('Ticket').countDocuments();
    this.ticketNumber = `PG-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

ticketSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('priority')) {
    const slaMinutes = {
      'Critical': parseInt(process.env.DEFAULT_SLA_CRITICAL) || 60,
      'High': parseInt(process.env.DEFAULT_SLA_HIGH) || 240,
      'Medium': parseInt(process.env.DEFAULT_SLA_MEDIUM) || 480,
      'Low': parseInt(process.env.DEFAULT_SLA_LOW) || 1440
    };
    
    this.sla.slaMinutes = slaMinutes[this.priority];
    this.sla.expectedResolution = new Date(Date.now() + this.sla.slaMinutes * 60 * 1000);
  }
  next();
});

ticketSchema.methods.addComment = function(userId, content, isInternal = false) {
  this.comments.push({
    user: userId,
    content,
    isInternal,
    createdAt: new Date()
  });
  return this.save();
};


ticketSchema.methods.updateStatus = function(newStatus, userId) {
  this.status = newStatus;
  
  if (newStatus === 'Resolved' || newStatus === 'Closed') {
    this.sla.actualResolution = new Date();
    this.resolution.resolvedBy = userId;
    this.resolution.resolvedAt = new Date();
  }
  
  return this.save();
};


ticketSchema.methods.assignTicket = function(assignedTo, teamId) {
  this.assignedTo = assignedTo;
  this.team = teamId;
  this.status = 'In Progress';
  return this.save();
};


ticketSchema.methods.escalateTicket = function() {
  this.sla.escalated = true;
  this.sla.escalatedAt = new Date();
  this.sla.escalationLevel += 1;
  this.priority = this.priority === 'Low' ? 'Medium' : 
                  this.priority === 'Medium' ? 'High' : 'Critical';
  return this.save();
};

ticketSchema.methods.checkSLAViolation = function() {
  if (this.status === 'Resolved' || this.status === 'Closed') {
    return false;
  }
  
  const now = new Date();
  if (this.sla.expectedResolution && now > this.sla.expectedResolution) {
    if (!this.sla.isViolated) {
      this.sla.isViolated = true;
      this.sla.violatedAt = now;
      this.save();
    }
    return true;
  }
  return false;
};


ticketSchema.statics.getByStatus = function(status) {
  return this.find({ status }).populate('createdBy assignedTo team');
};

ticketSchema.statics.getByPriority = function(priority) {
  return this.find({ priority }).populate('createdBy assignedTo team');
};


ticketSchema.statics.getViolatedTickets = function() {
  return this.find({ 'sla.isViolated': true }).populate('createdBy assignedTo team');
};


ticketSchema.statics.searchTickets = function(query) {
  return this.find({
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { ticketNumber: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ]
  }).populate('createdBy assignedTo team');
};

module.exports = mongoose.model('Ticket', ticketSchema);





