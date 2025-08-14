const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Project = require('../models/Project');
const Property = require('../models/Property');
const { auth, isBuilder } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/projects
// @desc    Create a new project (Builder only)
// @access  Private (Builder)
router.post('/', [
  auth,
  isBuilder,
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Project name must be between 2-100 characters'),
  body('location.street').notEmpty().withMessage('Street address is required'),
  body('location.city').notEmpty().withMessage('City is required'),
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.pincode').notEmpty().withMessage('Pincode is required'),
  body('totalPlotCount').isInt({ min: 1 }).withMessage('Total plot count must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const projectData = {
      ...req.body,
      createdBy: req.user._id
    };

    const project = new Project(projectData);
    await project.save();

    await project.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error while creating project' });
  }
});

// @route   GET /api/projects
// @desc    Get all projects with filters (Builder only)
// @access  Private (Builder)
router.get('/', [
  auth,
  isBuilder,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1-100'),
  query('status').optional().isIn(['Planning', 'Under Construction', 'Ready to Move', 'Completed']).withMessage('Invalid status')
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
    if (req.query.city) filter['location.city'] = new RegExp(req.query.city, 'i');
    if (req.query.state) filter['location.state'] = new RegExp(req.query.state, 'i');

    const projects = await Project.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Project.countDocuments(filter);

    res.json({
      projects,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalProjects: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error while fetching projects' });
  }
});

// @route   GET /api/projects/:id
// @desc    Get single project by ID (Builder only)
// @access  Private (Builder)
router.get('/:id', [auth, isBuilder], async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    }).populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get units/properties in this project
    const units = await Property.find({
      createdBy: req.user._id,
      'address.city': project.location.city,
      'address.state': project.location.state
    });

    res.json({ 
      project,
      units: units.length,
      unitsList: units
    });
  } catch (error) {
    console.error('Get project error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    res.status(500).json({ message: 'Server error while fetching project' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update project (Builder only)
// @access  Private (Builder)
router.put('/:id', [
  auth,
  isBuilder,
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Project name must be between 2-100 characters'),
  body('totalPlotCount').optional().isInt({ min: 1 }).withMessage('Total plot count must be at least 1'),
  body('status').optional().isIn(['Planning', 'Under Construction', 'Ready to Move', 'Completed']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    console.error('Update project error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    res.status(500).json({ message: 'Server error while updating project' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project (Builder only)
// @access  Private (Builder)
router.delete('/:id', [auth, isBuilder], async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    res.status(500).json({ message: 'Server error while deleting project' });
  }
});

// @route   POST /api/projects/:id/units
// @desc    Add unit/property to project (Builder only)
// @access  Private (Builder)
router.post('/:id/units', [
  auth,
  isBuilder,
  body('type').isIn(['Plot', 'Apartment', 'House']).withMessage('Type must be Plot, Apartment, or House'),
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

    // Check if project exists and belongs to user
    const project = await Project.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Create property/unit with project location
    const unitData = {
      ...req.body,
      address: {
        street: req.body.address?.street || project.location.street,
        city: project.location.city,
        state: project.location.state,
        pincode: project.location.pincode,
        landmark: req.body.address?.landmark || project.location.landmark
      },
      createdBy: req.user._id
    };

    const unit = new Property(unitData);
    await unit.save();

    await unit.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Unit added to project successfully',
      unit,
      project: {
        id: project._id,
        name: project.name
      }
    });
  } catch (error) {
    console.error('Add unit to project error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    res.status(500).json({ message: 'Server error while adding unit to project' });
  }
});

// @route   GET /api/projects/:id/units
// @desc    Get all units in a project (Builder only)
// @access  Private (Builder)
router.get('/:id/units', [auth, isBuilder], async (req, res) => {
  try {
    // Check if project exists and belongs to user
    const project = await Project.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get all units/properties in this project location
    const units = await Property.find({
      createdBy: req.user._id,
      'address.city': project.location.city,
      'address.state': project.location.state,
      'address.pincode': project.location.pincode
    }).populate('createdBy', 'name email');

    res.json({
      project: {
        id: project._id,
        name: project.name,
        location: project.location
      },
      units,
      totalUnits: units.length
    });
  } catch (error) {
    console.error('Get project units error:', error);
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid project ID' });
    }
    res.status(500).json({ message: 'Server error while fetching project units' });
  }
});

module.exports = router;