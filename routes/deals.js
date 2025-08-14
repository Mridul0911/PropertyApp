const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Deal = require('../models/Deal');
const Customer = require('../models/Customer');
const Property = require('../models/Property');
const Project = require('../models/Project');
const { auth, isBrokerOrBuilder } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/deals
// @desc    Create a new deal
// @access  Private (Broker/Builder)
router.post('/', [
  auth,
  isBrokerOrBuilder,
  body('customer').isMongoId().withMessage('Valid customer ID is required'),
  body('dealType').isIn(['Property Sale', 'Property Rent', 'Project Unit Sale']).withMessage('Invalid deal type'),
  body('dealValue').isNumeric().isFloat({ min: 0 }).withMessage('Deal value must be a positive number'),
  body('commission.percentage').optional().isFloat({ min: 0, max: 100 }).withMessage('Commission percentage must be between 0-100'),
  body('commission.amount').optional().isFloat({ min: 0 }).withMessage('Commission amount must be positive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    // Verify customer belongs to user
    const customer = await Customer.findOne({
      _id: req.body.customer,
      assignedTo: req.user._id
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    // Verify property or project belongs to user (if provided)
    if (req.body.property) {
      const property = await Property.findOne({
        _id: req.body.property,
        createdBy: req.user._id
      });
      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }
    }

    if (req.body.project) {
      const project = await Project.findOne({
        _id: req.body.project,
        createdBy: req.user._id
      });
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }

    const dealData = {
      ...req.body,
      createdBy: req.user._id
    };

    const deal = new Deal(dealData);
    await deal.save();

    await deal.populate([
      { path: 'customer', select: 'name contact' },
      { path: 'property', select: 'type address price' },
      { path: 'project', select: 'name location' },
      { path: 'createdBy', select: 'name email role' }
    ]);

    res.status(201).json({
      message: 'Deal created successfully',
      deal
    });
  } catch (error) {
    console.error('Create deal error:', error);
    res.status(500).json({ message: 'Server error while creating deal' });
  }
});

// @route   GET /api/deals
// @desc    Get all deals with filters
// @access  Private (Broker/Builder)
router.get('/', [
  auth,
  isBrokerOrBuilder,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  query('status').optional().isIn(['In Progress', 'Completed', 'Cancelled']).withMessage('Invalid status'),
  query('dealType').optional().isIn(['Property Sale', 'Property Rent', 'Project Unit Sale']).withMessage('Invalid deal type')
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
    
    if (req.query.status) filter.status = req.query.status;
    if (req.query.dealType) filter.dealType = req.query.dealType;
    
    // Deal value range filter
    if (req.query.minValue) filter.dealValue = { $gte: parseFloat(req.query.minValue) };
    if (req.query.maxValue) filter.dealValue = { ...filter.dealValue, $lte: parseFloat(req.query.maxValue) };

    // Date range filters
    if (req.query.dealFrom) filter.dealDate = { $gte: new Date(req.query.dealFrom) };
    if (req.query.dealTo) filter.dealDate = { ...filter.dealDate, $lte: new Date(req.query.dealTo) };

    const deals = await Deal.find(filter)
      .populate('customer', 'name contact')
      .populate('property', 'type address price')
      .populate('project', 'name location')
      .populate('createdBy', 'name email role')
      .sort({ dealDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Deal.countDocuments(filter);

    // Calculate summary statistics
    const stats = await Deal.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalValue: { $sum: '$dealValue' },
          totalCommission: { $sum: '$commission.amount' },
          completedDeals: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
          },
          inProgressDeals: {
            $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] }
          },
          cancelledDeals: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      deals,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalDeals: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      statistics: stats[0] || {
        totalValue: 0,
        totalCommission: 0,
        completedDeals: 0,
        inProgressDeals: 0,
        cancelledDeals: 0
      }
    });
  } catch (error) {
    console.error('Get deals error:', error);
    res.status(500).json({ message: 'Server error while fetching deals' });
  }
});

// @route   GET /api/deals/:id
// @desc    Get single deal by ID
// @access  Private (Broker/Builder)
router.get('/:id', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const deal = await Deal.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    })
    .populate('customer', 'name contact budget propertyInterest')
    .populate('property', 'type address price ownerDetails')
    .populate('project', 'name location totalPlotCount')
    .populate('createdBy', 'name email role')
    .populate('notes.addedBy', 'name');

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    res.json({ deal });
  } catch (error) {
    console.error('Get deal error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid deal ID' });
    }
    res.status(500).json({ message: 'Server error while fetching deal' });
  }
});

// @route   PUT /api/deals/:id
// @desc    Update deal
// @access  Private (Broker/Builder)
router.put('/:id', [
  auth,
  isBrokerOrBuilder,
  body('dealValue').optional().isNumeric().isFloat({ min: 0 }).withMessage('Deal value must be a positive number'),
  body('status').optional().isIn(['In Progress', 'Completed', 'Cancelled']).withMessage('Invalid status'),
  body('commission.percentage').optional().isFloat({ min: 0, max: 100 }).withMessage('Commission percentage must be between 0-100'),
  body('commission.amount').optional().isFloat({ min: 0 }).withMessage('Commission amount must be positive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    // If status is being changed to completed, set completion date
    if (req.body.status === 'Completed') {
      req.body.completionDate = new Date();
    }

    const deal = await Deal.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    .populate('customer', 'name contact')
    .populate('property', 'type address price')
    .populate('project', 'name location')
    .populate('createdBy', 'name email role');

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    // Update customer status if deal is completed
    if (deal.status === 'Completed') {
      await Customer.findByIdAndUpdate(deal.customer._id, {
        status: 'Deal Closed'
      });
    }

    res.json({
      message: 'Deal updated successfully',
      deal
    });
  } catch (error) {
    console.error('Update deal error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid deal ID' });
    }
    res.status(500).json({ message: 'Server error while updating deal' });
  }
});

// @route   DELETE /api/deals/:id
// @desc    Delete deal
// @access  Private (Broker/Builder)
router.delete('/:id', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const deal = await Deal.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    res.json({ message: 'Deal deleted successfully' });
  } catch (error) {
    console.error('Delete deal error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid deal ID' });
    }
    res.status(500).json({ message: 'Server error while deleting deal' });
  }
});

// @route   POST /api/deals/:id/notes
// @desc    Add note to deal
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

    const deal = await Deal.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!deal) {
      return res.status(404).json({ message: 'Deal not found' });
    }

    deal.notes.push({
      note: req.body.note,
      addedBy: req.user._id
    });

    await deal.save();
    await deal.populate('notes.addedBy', 'name');

    res.json({
      message: 'Note added successfully',
      notes: deal.notes
    });
  } catch (error) {
    console.error('Add deal note error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid deal ID' });
    }
    res.status(500).json({ message: 'Server error while adding note' });
  }
});

// @route   GET /api/deals/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private (Broker/Builder)
router.get('/stats/dashboard', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const firstDayOfNextMonth = new Date(currentYear, currentMonth + 1, 1);

    // Overall statistics
    const totalStats = await Deal.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: null,
          totalDeals: { $sum: 1 },
          totalValue: { $sum: '$dealValue' },
          totalCommission: { $sum: '$commission.amount' },
          completedDeals: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
          },
          inProgressDeals: {
            $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] }
          }
        }
      }
    ]);

    // Monthly statistics
    const monthlyStats = await Deal.aggregate([
      {
        $match: {
          createdBy: userId,
          dealDate: {
            $gte: firstDayOfMonth,
            $lt: firstDayOfNextMonth
          }
        }
      },
      {
        $group: {
          _id: null,
          monthlyDeals: { $sum: 1 },
          monthlyValue: { $sum: '$dealValue' },
          monthlyCommission: { $sum: '$commission.amount' }
        }
      }
    ]);

    // Deal type breakdown
    const dealTypeStats = await Deal.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: '$dealType',
          count: { $sum: 1 },
          totalValue: { $sum: '$dealValue' }
        }
      }
    ]);

    res.json({
      overall: totalStats[0] || {
        totalDeals: 0,
        totalValue: 0,
        totalCommission: 0,
        completedDeals: 0,
        inProgressDeals: 0
      },
      monthly: monthlyStats[0] || {
        monthlyDeals: 0,
        monthlyValue: 0,
        monthlyCommission: 0
      },
      dealTypes: dealTypeStats,
      period: {
        month: currentMonth + 1,
        year: currentYear
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error while fetching statistics' });
  }
});

module.exports = router;