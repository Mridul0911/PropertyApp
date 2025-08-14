const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  contact: {
    phone: { type: String, required: true },
    email: { type: String },
    alternatePhone: { type: String }
  },
  budget: {
    min: { type: Number, required: true },
    max: { type: Number, required: true }
  },
  propertyInterest: {
    type: [String],
    enum: ['Plot', 'Apartment', 'House'],
    required: [true, 'Property interest is required']
  },
  preferredLocations: [String],
  requirements: {
    type: String,
    maxlength: [500, 'Requirements cannot exceed 500 characters']
  },
  followUpDate: {
    type: Date,
    required: [true, 'Follow-up date is required']
  },
  status: {
    type: String,
    enum: ['New Lead', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiating', 'Deal Closed', 'Not Interested'],
    default: 'New Lead'
  },
  notes: [{
    note: String,
    date: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  // Lead source
  source: {
    type: String,
    enum: ['Website', 'Referral', 'Advertisement', 'Walk-in', 'Social Media', 'Other'],
    default: 'Other'
  },
  
  // Assigned to
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  language: {
    type: String,
    enum: ['English', 'Hindi'],
    default: 'English'
  }
}, {
  timestamps: true
});

// Index for better search performance
customerSchema.index({ assignedTo: 1 });
customerSchema.index({ status: 1 });
customerSchema.index({ followUpDate: 1 });

module.exports = mongoose.model('Customer', customerSchema);