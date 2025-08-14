const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [100, 'Project name cannot exceed 100 characters']
  },
  location: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    landmark: { type: String }
  },
  approvals: [{
    approvalType: { type: String },
    authority: { type: String },
    approvalNumber: { type: String },
    approvalDate: { type: Date },
    expiryDate: { type: Date }
  }],
  totalPlotCount: {
    type: Number,
    required: [true, 'Total plot count is required'],
    min: [1, 'Plot count must be at least 1']
  },
  availablePlotCount: {
    type: Number,
    default: function() { return this.totalPlotCount; }
  },
  description: { type: String },
  amenities: [String],
  photos: [{
    url: String,
    caption: String
  }],
  
  // Project status
  status: {
    type: String,
    enum: ['Planning', 'Under Construction', 'Ready to Move', 'Completed'],
    default: 'Planning'
  },
  
  // Builder details
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Project timeline
  startDate: { type: Date },
  expectedCompletionDate: { type: Date },
  
  language: {
    type: String,
    enum: ['English', 'Hindi'],
    default: 'English'
  }
}, {
  timestamps: true
});

// Index for better search performance
projectSchema.index({ createdBy: 1 });
projectSchema.index({ 'location.city': 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);