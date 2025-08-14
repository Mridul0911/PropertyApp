const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer is required']
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  dealType: {
    type: String,
    enum: ['Property Sale', 'Property Rent', 'Project Unit Sale'],
    required: [true, 'Deal type is required']
  },
  dealValue: {
    type: Number,
    required: [true, 'Deal value is required'],
    min: [0, 'Deal value cannot be negative']
  },
  commission: {
    percentage: { type: Number, min: 0, max: 100 },
    amount: { type: Number, min: 0 }
  },
  status: {
    type: String,
    enum: ['In Progress', 'Completed', 'Cancelled'],
    default: 'In Progress'
  },
  
  // Deal timeline
  dealDate: {
    type: Date,
    default: Date.now
  },
  completionDate: { type: Date },
  
  // Deal details
  paymentTerms: { type: String },
  specialConditions: { type: String },
  documents: [{
    name: String,
    url: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  
  // Parties involved
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Deal notes and history
  notes: [{
    note: String,
    date: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  language: {
    type: String,
    enum: ['English', 'Hindi'],
    default: 'English'
  }
}, {
  timestamps: true
});

// Validation: Either property or project should be present
dealSchema.pre('save', function(next) {
  if (!this.property && !this.project) {
    next(new Error('Either property or project must be specified'));
  } else if (this.property && this.project) {
    next(new Error('Cannot specify both property and project'));
  } else {
    next();
  }
});

// Index for better search performance
dealSchema.index({ createdBy: 1 });
dealSchema.index({ status: 1 });
dealSchema.index({ dealDate: -1 });

module.exports = mongoose.model('Deal', dealSchema);