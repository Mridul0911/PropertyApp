const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // Common fields for all property types
  type: {
    type: String,
    enum: ['Plot', 'Apartment', 'House'],
    required: [true, 'Property type is required']
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    landmark: { type: String }
  },
  listingType: {
    type: String,
    enum: ['Sell', 'Rent'],
    required: [true, 'Listing type is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  ownerDetails: {
    name: { type: String, required: true },
    contact: { type: String, required: true },
    email: { type: String }
  },
  photos: [{
    url: String,
    caption: String
  }],
  isHotProperty: {
    type: Boolean,
    default: false
  },
  
  // Type-specific fields
  // For Apartments
  towers: { type: Number },
  floorsPerTower: { type: Number },
  totalUnits: { type: Number },
  amenities: [String],
  parkingSpaces: { type: Number },
  
  // For Plots
  size: { type: String }, // e.g., "1200 sq ft"
  facing: { type: String }, // e.g., "North", "East"
  isCorner: { type: Boolean },
  hasGarden: { type: Boolean },
  vastuCompliant: { type: Boolean },
  
  // For Houses
  floors: { type: Number },
  builtUpArea: { type: String },
  furnishingStatus: {
    type: String,
    enum: ['Furnished', 'Semi-Furnished', 'Unfurnished']
  },
  hasParking: { type: Boolean },
  hasGarden: { type: Boolean },
  
  // Meta fields
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Available', 'Sold', 'Rented', 'Under Negotiation'],
    default: 'Available'
  },
  description: { type: String },
  language: {
    type: String,
    enum: ['English', 'Hindi'],
    default: 'English'
  }
}, {
  timestamps: true
});

// Index for better search performance
propertySchema.index({ type: 1, 'address.city': 1, listingType: 1 });
propertySchema.index({ createdBy: 1 });
propertySchema.index({ price: 1 });

module.exports = mongoose.model('Property', propertySchema);