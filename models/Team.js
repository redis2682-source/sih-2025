const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true,
    unique: true,
    maxlength: [100, 'Team name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Hardware Support', 'Software Support', 'Network Support', 'Email Support',
      'Security Support', 'Application Support', 'Infrastructure Support', 'General IT'
    ]
  },
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Team lead is required']
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['member', 'senior', 'lead'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  skills: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  specializations: [{
    type: String,
    trim: true
  }],
  workingHours: {
    start: {
      type: String,
      default: '09:00'
    },
    end: {
      type: String,
      default: '18:00'
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata'
    },
    workingDays: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    }]
  },
  sla: {
    responseTime: {
      type: Number,
      default: 30 
    },
    resolutionTime: {
      type: Number,
      default: 480 
    },
    escalationTime: {
      type: Number,
      default: 240 
    }
  },
  capacity: {
    maxTickets: {
      type: Number,
      default: 50
    },
    currentLoad: {
      type: Number,
      default: 0
    }
  },
  performance: {
    totalTickets: {
      type: Number,
      default: 0
    },
    resolvedTickets: {
      type: Number,
      default: 0
    },
    averageResolutionTime: {
      type: Number,
      default: 0
    },
    slaCompliance: {
      type: Number,
      default: 0
    },
    customerSatisfaction: {
      type: Number,
      default: 0
    }
  },
  escalationPath: [{
    level: {
      type: Number,
      required: true
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    conditions: {
      timeThreshold: Number, 
      priority: [String],
      category: [String]
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


teamSchema.index({ name: 1 });
teamSchema.index({ category: 1 });
teamSchema.index({ lead: 1 });
teamSchema.index({ 'members.user': 1 });
teamSchema.index({ isActive: 1 });


teamSchema.virtual('size').get(function() {
  return this.members.filter(member => member.isActive).length;
});


teamSchema.virtual('loadPercentage').get(function() {
  return this.capacity.maxTickets > 0 ? 
    (this.capacity.currentLoad / this.capacity.maxTickets) * 100 : 0;
});


teamSchema.virtual('slaCompliancePercentage').get(function() {
  return this.performance.totalTickets > 0 ? 
    (this.performance.resolvedTickets / this.performance.totalTickets) * 100 : 0;
});


teamSchema.methods.addMember = function(userId, role = 'member') {
  const existingMember = this.members.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (existingMember) {
    existingMember.isActive = true;
    existingMember.role = role;
  } else {
    this.members.push({
      user: userId,
      role,
      joinedAt: new Date(),
      isActive: true
    });
  }
  
  return this.save();
};


teamSchema.methods.removeMember = function(userId) {
  const member = this.members.find(member => 
    member.user.toString() === userId.toString()
  );
  
  if (member) {
    member.isActive = false;
  }
  
  return this.save();
};

teamSchema.methods.updateCapacity = function(currentLoad) {
  this.capacity.currentLoad = currentLoad;
  return this.save();
};


teamSchema.methods.updatePerformance = function(ticketResolved, resolutionTime, rating) {
  this.performance.totalTickets += 1;
  
  if (ticketResolved) {
    this.performance.resolvedTickets += 1;
    

    const totalTime = this.performance.averageResolutionTime * (this.performance.resolvedTickets - 1);
    this.performance.averageResolutionTime = (totalTime + resolutionTime) / this.performance.resolvedTickets;
    
 
    this.performance.slaCompliance = (this.performance.resolvedTickets / this.performance.totalTickets) * 100;
  }
  
  if (rating) {
  
    const totalRating = this.performance.customerSatisfaction * (this.performance.resolvedTickets - 1);
    this.performance.customerSatisfaction = (totalRating + rating) / this.performance.resolvedTickets;
  }
  
  return this.save();
};


teamSchema.methods.getAvailableMembers = function() {
  return this.members.filter(member => member.isActive);
};

teamSchema.methods.getEscalationTeam = function(level) {
  const escalation = this.escalationPath.find(esc => esc.level === level);
  return escalation ? escalation.team : null;
};


teamSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true }).populate('lead members.user');
};


teamSchema.statics.findBySkill = function(skill) {
  return this.find({ 
    skills: { $in: [skill.toLowerCase()] },
    isActive: true 
  }).populate('lead members.user');
};


teamSchema.statics.getTeamsWithCapacity = function() {
  return this.find({
    isActive: true,
    $expr: {
      $lt: ['$capacity.currentLoad', '$capacity.maxTickets']
    }
  }).populate('lead members.user');
};

module.exports = mongoose.model('Team', teamSchema);





