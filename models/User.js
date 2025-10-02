const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: [true, 'Employee ID is required'],
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^\+?[\d\s-()]+$/, 'Please provide a valid phone number']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: [
      'IT', 'HR', 'Finance', 'Operations', 'Maintenance', 
      'Security', 'Administration', 'Engineering', 'Other'
    ]
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  role: {
    type: String,
    enum: ['employee', 'agent', 'admin', 'super_admin'],
    default: 'employee'
  },
  permissions: [{
    type: String,
    enum: [
      'create_ticket', 'view_ticket', 'update_ticket', 'delete_ticket',
      'assign_ticket', 'escalate_ticket', 'close_ticket', 'view_analytics',
      'manage_users', 'manage_teams', 'manage_sla', 'manage_knowledge_base'
    ]
  }],
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    },
    pushNotifications: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'hi', 'bn', 'te', 'ta', 'mr', 'gu', 'kn', 'ml', 'or', 'pa']
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  profileImage: {
    type: String,
    default: null
  },
  externalAccounts: [{
    platform: {
      type: String,
      enum: ['GLPI', 'Solman', 'Email', 'Other']
    },
    accountId: String,
    credentials: {
      type: mongoose.Schema.Types.Mixed,
      select: false
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


userSchema.index({ employeeId: 1 });
userSchema.index({ email: 1 });
userSchema.index({ department: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

userSchema.virtual('fullName').get(function() {
  return `${this.name} (${this.employeeId})`;
});

ving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});


userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.updateLastLogin = function() {
  this.lastLogin = new Date();
  return this.save({ validateBeforeSave: false });
};


userSchema.methods.getTickets = function() {
  return mongoose.model('Ticket').find({ 
    $or: [
      { createdBy: this._id },
      { assignedTo: this._id }
    ]
  });
};

userSchema.methods.hasPermission = function(permission) {
  return this.permissions.includes(permission) || this.role === 'super_admin';
};

module.exports = mongoose.model('User', userSchema);





