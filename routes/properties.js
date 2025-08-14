const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Property = require('../models/Property');
const { auth, isBroker } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/properties
// @desc    Create a new property (Broker only)
// @access  Private (Broker)
router.post('/', [
  auth,
  isBroker,
  body('type').isIn(['Plot', 'Apartment', 'House']).withMessage('Type must be Plot, Apartment, or House'),
  body('address.street').notEmpty().withMessage('Street address is required'),
  body('address.city').notEmpty().withMessage('City is required'),
  body('address.state').notEmpty().withMessage('State is required'),
  body('address.pincode').notEmpty().withMessage('Pincode is required'),
  body('listingType').isIn(['Sell', 'Rent']).withMessage('Listing type must be Sell or Rent'),
  body('price').isNumeric().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('ownerDetails.name').notEmpty().withMessage('Owner name is required'),
  body('ownerDetails.contact').notEmpty().withMessage('Owner contact is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const propertyData = {
      ...req.body,
      createdBy: req.user._id
    };

    const property = new Property(propertyData);
    await property.save();

    await property.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Property created successfully',
      property
    });
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ message: 'Server error while creating property' });
  }
});

// @route   GET /api/properties
// @desc    Get all properties with filters (Broker only)
// @access  Private (Broker)
router.get('/', [
  auth,
  isBroker,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  query('type').optional().isIn(['Plot', 'Apartment', 'House']).withMessage('Invalid property type'),
  query('listingType').optional().isIn(['Sell', 'Rent']).withMessage('Invalid listing type'),
  query('status').optional().isIn(['Available', 'Sold', 'Rented', 'Under Negotiation']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { createdBy: req.user._id };
    
    if (req.query.type) filter.type = req.query.type;
    if (req.query.listingType) filter.listingType = req.query.listingType;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.city) filter['address.city'] = new RegExp(req.query.city, 'i');
    if (req.query.minPrice) filter.price = { ...filter.price, $gte: parseFloat(req.query.minPrice) };
    if (req.query.maxPrice) filter.price = { ...filter.price, $lte: parseFloat(req.query.maxPrice) };
    if (req.query.isHotProperty) filter.isHotProperty = req.query.isHotProperty === 'true';

    const properties = await Property.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Property.countDocuments(filter);

    res.json({
      properties,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalProperties: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ message: 'Server error while fetching properties' });
  }
});

// @route   GET /api/properties/:id
// @desc    Get single property by ID (Broker only)
// @access  Private (Broker)
router.get('/:id', [auth, isBroker], async (req, res) => {
  try {
    const property = await Property.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    }).populate('createdBy', 'name email');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({ property });
  } catch (error) {
    console.error('Get property error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid property ID' });
    }
    res.status(500).json({ message: 'Server error while fetching property' });
  }
});

// @route   PUT /api/properties/:id
// @desc    Update property (Broker only)
// @access  Private (Broker)
router.put('/:id', [
  auth,
  isBroker,
  body('type').optional().isIn(['Plot', 'Apartment', 'House']).withMessage('Type must be Plot, Apartment, or House'),
  body('listingType').optional().isIn(['Sell', 'Rent']).withMessage('Listing type must be Sell or Rent'),
  body('price').optional().isNumeric().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('status').optional().isIn(['Available', 'Sold', 'Rented', 'Under Negotiation']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const property = await Property.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({
      message: 'Property updated successfully',
      property
    });
  } catch (error) {
    console.error('Update property error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid property ID' });
    }
    res.status(500).json({ message: 'Server error while updating property' });
  }
});

// @route   DELETE /api/properties/:id
// @desc    Delete property (Broker only)
// @access  Private (Broker)
router.delete('/:id', [auth, isBroker], async (req, res) => {
  try {
    const property = await Property.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Delete property error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid property ID' });
    }
    res.status(500).json({ message: 'Server error while deleting property' });
  }
});

// @route   GET /api/properties/search/advanced
// @desc    Advanced property search (Broker only)
// @access  Private (Broker)
router.get('/search/advanced', [auth, isBroker], async (req, res) => {
  try {
    const {
      keyword,
      type,
      listingType,
      minPrice,
      maxPrice,
      city,
      state,
      isHotProperty,
      status,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { createdBy: req.user._id };
    
    // Text search in multiple fields
    if (keyword) {
      filter.$or = [
        { 'address.street': new RegExp(keyword, 'i') },
        { 'address.city': new RegExp(keyword, 'i') },
        { 'ownerDetails.name': new RegExp(keyword, 'i') },
        { description: new RegExp(keyword, 'i') }
      ];
    }

    if (type) filter.type = type;
    if (listingType) filter.listingType = listingType;
    if (city) filter['address.city'] = new RegExp(city, 'i');
    if (state) filter['address.state'] = new RegExp(state, 'i');
    if (status) filter.status = status;
    if (isHotProperty !== undefined) filter.isHotProperty = isHotProperty === 'true';
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const properties = await Property.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Property.countDocuments(filter);

    res.json({
      properties,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalProperties: total
      }
    });
  } catch (error) {
    console.error('Advanced search error:', error);
    res.status(500).json({ message: 'Server error during search' });
  }
});

module.exports = router;