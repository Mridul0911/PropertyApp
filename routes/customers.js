const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Customer = require('../models/Customer');
const { auth, isBrokerOrBuilder } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/customers
// @desc    Create a new customer
// @access  Private (Broker/Builder)
router.post('/', [
  auth,
  isBrokerOrBuilder,
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2-50 characters'),
  body('contact.phone').notEmpty().withMessage('Phone number is required'),
  body('budget.min').isNumeric().isFloat({ min: 0 }).withMessage('Minimum budget must be a positive number'),
  body('budget.max').isNumeric().isFloat({ min: 0 }).withMessage('Maximum budget must be a positive number'),
  body('propertyInterest').isArray({ min: 1 }).withMessage('At least one property interest is required'),
  body('propertyInterest.*').isIn(['Plot', 'Apartment', 'House']).withMessage('Invalid property interest'),
  body('followUpDate').isISO8601().withMessage('Follow-up date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    // Validate budget range
    if (req.body.budget.min > req.body.budget.max) {
      return res.status(400).json({ 
        message: 'Minimum budget cannot be greater than maximum budget' 
      });
    }

    const customerData = {
      ...req.body,
      assignedTo: req.user._id
    };

    const customer = new Customer(customerData);
    await customer.save();

    await customer.populate('assignedTo', 'name email role');

    res.status(201).json({
      message: 'Customer created successfully',
      customer
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ message: 'Server error while creating customer' });
  }
});

// @route   GET /api/customers
// @desc    Get all customers with filters
// @access  Private (Broker/Builder)
router.get('/', [
  auth,
  isBrokerOrBuilder,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  query('status').optional().isIn(['New Lead', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiating', 'Deal Closed', 'Not Interested']).withMessage('Invalid status')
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
    const filter = { assignedTo: req.user._id };
    
    if (req.query.status) filter.status = req.query.status;
    if (req.query.propertyInterest) filter.propertyInterest = { $in: [req.query.propertyInterest] };
    if (req.query.source) filter.source = req.query.source;
    
    // Budget range filter
    if (req.query.minBudget) filter['budget.max'] = { $gte: parseFloat(req.query.minBudget) };
    if (req.query.maxBudget) filter['budget.min'] = { $lte: parseFloat(req.query.maxBudget) };

    // Follow-up date filters
    if (req.query.followUpFrom) filter.followUpDate = { $gte: new Date(req.query.followUpFrom) };
    if (req.query.followUpTo) filter.followUpDate = { ...filter.followUpDate, $lte: new Date(req.query.followUpTo) };

    const customers = await Customer.find(filter)
      .populate('assignedTo', 'name email role')
      .populate('notes.addedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Customer.countDocuments(filter);

    res.json({
      customers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalCustomers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ message: 'Server error while fetching customers' });
  }
});

// @route   GET /api/customers/:id
// @desc    Get single customer by ID
// @access  Private (Broker/Builder)
router.get('/:id', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      assignedTo: req.user._id
    })
    .populate('assignedTo', 'name email role')
    .populate('notes.addedBy', 'name');

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({ customer });
  } catch (error) {
    console.error('Get customer error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }
    res.status(500).json({ message: 'Server error while fetching customer' });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private (Broker/Builder)
router.put('/:id', [
  auth,
  isBrokerOrBuilder,
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2-50 characters'),
  body('budget.min').optional().isNumeric().isFloat({ min: 0 }).withMessage('Minimum budget must be a positive number'),
  body('budget.max').optional().isNumeric().isFloat({ min: 0 }).withMessage('Maximum budget must be a positive number'),
  body('propertyInterest').optional().isArray({ min: 1 }).withMessage('At least one property interest is required'),
  body('propertyInterest.*').optional().isIn(['Plot', 'Apartment', 'House']).withMessage('Invalid property interest'),
  body('status').optional().isIn(['New Lead', 'Contacted', 'Interested', 'Site Visit Scheduled', 'Negotiating', 'Deal Closed', 'Not Interested']).withMessage('Invalid status'),
  body('followUpDate').optional().isISO8601().withMessage('Follow-up date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    // Validate budget range if both are provided
    if (req.body.budget && req.body.budget.min && req.body.budget.max) {
      if (req.body.budget.min > req.body.budget.max) {
        return res.status(400).json({ 
          message: 'Minimum budget cannot be greater than maximum budget' 
        });
      }
    }

    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, assignedTo: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    .populate('assignedTo', 'name email role')
    .populate('notes.addedBy', 'name');

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({
      message: 'Customer updated successfully',
      customer
    });
  } catch (error) {
    console.error('Update customer error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }
    res.status(500).json({ message: 'Server error while updating customer' });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete customer
// @access  Private (Broker/Builder)
router.delete('/:id', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      assignedTo: req.user._id
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Delete customer error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }
    res.status(500).json({ message: 'Server error while deleting customer' });
  }
});

// @route   POST /api/customers/:id/notes
// @desc    Add note to customer
// @access  Private (Broker/Builder)
router.post('/:id/notes', [
  auth,
  isBrokerOrBuilder,
  body('note').trim().isLength({ min: 1, max: 500 }).withMessage('Note must be between 1-500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const customer = await Customer.findOne({
      _id: req.params.id,
      assignedTo: req.user._id
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    customer.notes.push({
      note: req.body.note,
      addedBy: req.user._id
    });

    await customer.save();
    await customer.populate('notes.addedBy', 'name');

    res.json({
      message: 'Note added successfully',
      notes: customer.notes
    });
  } catch (error) {
    console.error('Add note error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }
    res.status(500).json({ message: 'Server error while adding note' });
  }
});

// @route   GET /api/customers/followup/today
// @desc    Get customers with follow-up due today
// @access  Private (Broker/Builder)
router.get('/followup/today', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const customers = await Customer.find({
      assignedTo: req.user._id,
      followUpDate: {
        $gte: today,
        $lt: tomorrow
      },
      status: { $nin: ['Deal Closed', 'Not Interested'] }
    })
    .populate('assignedTo', 'name email role')
    .sort({ followUpDate: 1 });

    res.json({
      customers,
      count: customers.length,
      date: today.toISOString().split('T')[0]
    });
  } catch (error) {
    console.error('Get today followup error:', error);
    res.status(500).json({ message: 'Server error while fetching follow-up customers' });
  }
});

// @route   GET /api/customers/search/advanced
// @desc    Advanced customer search
// @access  Private (Broker/Builder)
router.get('/search/advanced', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const {
      keyword,
      status,
      propertyInterest,
      minBudget,
      maxBudget,
      source,
      followUpFrom,
      followUpTo,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { assignedTo: req.user._id };
    
    // Text search in multiple fields
    if (keyword) {
      filter.$or = [
        { name: new RegExp(keyword, 'i') },
        { 'contact.phone': new RegExp(keyword, 'i') },
        { 'contact.email': new RegExp(keyword, 'i') },
        { requirements: new RegExp(keyword, 'i') }
      ];
    }

    if (status) filter.status = status;
    if (propertyInterest) filter.propertyInterest = { $in: [propertyInterest] };
    if (source) filter.source = source;
    
    if (minBudget || maxBudget) {
      if (minBudget) filter['budget.max'] = { $gte: parseFloat(minBudget) };
      if (maxBudget) filter['budget.min'] = { $lte: parseFloat(maxBudget) };
    }

    if (followUpFrom || followUpTo) {
      filter.followUpDate = {};
      if (followUpFrom) filter.followUpDate.$gte = new Date(followUpFrom);
      if (followUpTo) filter.followUpDate.$lte = new Date(followUpTo);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const customers = await Customer.find(filter)
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Customer.countDocuments(filter);

    res.json({
      customers,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalCustomers: total
      }
    });
  } catch (error) {
    console.error('Advanced customer search error:', error);
    res.status(500).json({ message: 'Server error during search' });
  }
});

module.exports = router;