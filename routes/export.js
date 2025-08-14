const express = require('express');
const Property = require('../models/Property');
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Project = require('../models/Project');
const { auth, isBrokerOrBuilder } = require('../middleware/auth');

const router = express.Router();

// Simple CSV converter function
const convertToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvHeaders = headers.join(',');
  
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header];
      // Handle values that might contain commas or quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value || '';
    }).join(',');
  });
  
  return [csvHeaders, ...csvRows].join('\n');
};

// @route   GET /api/export/properties
// @desc    Export properties to CSV
// @access  Private (Broker/Builder)
router.get('/properties', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const properties = await Property.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .lean();

    if (properties.length === 0) {
      return res.status(404).json({ message: 'No properties found to export' });
    }

    // Transform data for CSV
    const csvData = properties.map(property => ({
      'Property ID': property._id,
      'Type': property.type,
      'Listing Type': property.listingType,
      'Price': property.price,
      'Street': property.address.street,
      'City': property.address.city,
      'State': property.address.state,
      'Pincode': property.address.pincode,
      'Landmark': property.address.landmark || '',
      'Owner Name': property.ownerDetails.name,
      'Owner Contact': property.ownerDetails.contact,
      'Owner Email': property.ownerDetails.email || '',
      'Status': property.status,
      'Hot Property': property.isHotProperty ? 'Yes' : 'No',
      'Description': property.description || '',
      'Language': property.language,
      'Created Date': new Date(property.createdAt).toLocaleDateString(),
      'Created By': property.createdBy.name,
      
      // Type-specific fields
      'Towers': property.towers || '',
      'Floors Per Tower': property.floorsPerTower || '',
      'Total Units': property.totalUnits || '',
      'Amenities': property.amenities ? property.amenities.join('; ') : '',
      'Parking Spaces': property.parkingSpaces || '',
      
      'Size': property.size || '',
      'Facing': property.facing || '',
      'Is Corner': property.isCorner ? 'Yes' : (property.isCorner === false ? 'No' : ''),
      'Has Garden': property.hasGarden ? 'Yes' : (property.hasGarden === false ? 'No' : ''),
      'Vastu Compliant': property.vastuCompliant ? 'Yes' : (property.vastuCompliant === false ? 'No' : ''),
      
      'Floors': property.floors || '',
      'Built-up Area': property.builtUpArea || '',
      'Furnishing Status': property.furnishingStatus || '',
      'Has Parking': property.hasParking ? 'Yes' : (property.hasParking === false ? 'No' : '')
    }));

    const csv = convertToCSV(csvData);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="properties_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export properties error:', error);
    res.status(500).json({ message: 'Server error while exporting properties' });
  }
});

// @route   GET /api/export/customers
// @desc    Export customers to CSV
// @access  Private (Broker/Builder)
router.get('/customers', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const customers = await Customer.find({ assignedTo: req.user._id })
      .populate('assignedTo', 'name email')
      .lean();

    if (customers.length === 0) {
      return res.status(404).json({ message: 'No customers found to export' });
    }

    // Transform data for CSV
    const csvData = customers.map(customer => ({
      'Customer ID': customer._id,
      'Name': customer.name,
      'Phone': customer.contact.phone,
      'Email': customer.contact.email || '',
      'Alternate Phone': customer.contact.alternatePhone || '',
      'Min Budget': customer.budget.min,
      'Max Budget': customer.budget.max,
      'Property Interest': customer.propertyInterest.join('; '),
      'Preferred Locations': customer.preferredLocations ? customer.preferredLocations.join('; ') : '',
      'Requirements': customer.requirements || '',
      'Follow-up Date': new Date(customer.followUpDate).toLocaleDateString(),
      'Status': customer.status,
      'Source': customer.source,
      'Language': customer.language,
      'Created Date': new Date(customer.createdAt).toLocaleDateString(),
      'Assigned To': customer.assignedTo.name,
      'Notes Count': customer.notes ? customer.notes.length : 0
    }));

    const csv = convertToCSV(csvData);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="customers_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export customers error:', error);
    res.status(500).json({ message: 'Server error while exporting customers' });
  }
});

// @route   GET /api/export/deals
// @desc    Export deals to CSV
// @access  Private (Broker/Builder)
router.get('/deals', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    const deals = await Deal.find({ createdBy: req.user._id })
      .populate('customer', 'name contact')
      .populate('property', 'type address price')
      .populate('project', 'name location')
      .populate('createdBy', 'name email')
      .lean();

    if (deals.length === 0) {
      return res.status(404).json({ message: 'No deals found to export' });
    }

    // Transform data for CSV
    const csvData = deals.map(deal => ({
      'Deal ID': deal._id,
      'Customer Name': deal.customer.name,
      'Customer Phone': deal.customer.contact.phone,
      'Deal Type': deal.dealType,
      'Deal Value': deal.dealValue,
      'Commission Percentage': deal.commission.percentage || '',
      'Commission Amount': deal.commission.amount || '',
      'Status': deal.status,
      'Deal Date': new Date(deal.dealDate).toLocaleDateString(),
      'Completion Date': deal.completionDate ? new Date(deal.completionDate).toLocaleDateString() : '',
      'Payment Terms': deal.paymentTerms || '',
      'Special Conditions': deal.specialConditions || '',
      'Property Type': deal.property ? deal.property.type : '',
      'Property Address': deal.property ? `${deal.property.address.street} ${deal.property.address.city}` : '',
      'Property Price': deal.property ? deal.property.price : '',
      'Project Name': deal.project ? deal.project.name : '',
      'Project Location': deal.project ? `${deal.project.location.street} ${deal.project.location.city}` : '',
      'Created By': deal.createdBy.name,
      'Language': deal.language,
      'Notes Count': deal.notes ? deal.notes.length : 0
    }));

    const csv = convertToCSV(csvData);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="deals_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export deals error:', error);
    res.status(500).json({ message: 'Server error while exporting deals' });
  }
});

// @route   GET /api/export/projects
// @desc    Export projects to CSV (Builder only)
// @access  Private (Builder)
router.get('/projects', [auth], async (req, res) => {
  try {
    // Check if user is builder
    if (req.user.role !== 'Builder') {
      return res.status(403).json({ message: 'Access denied. Builder role required.' });
    }

    const projects = await Project.find({ createdBy: req.user._id })
      .populate('createdBy', 'name email')
      .lean();

    if (projects.length === 0) {
      return res.status(404).json({ message: 'No projects found to export' });
    }

    // Transform data for CSV
    const csvData = projects.map(project => ({
      'Project ID': project._id,
      'Name': project.name,
      'Street': project.location.street,
      'City': project.location.city,
      'State': project.location.state,
      'Pincode': project.location.pincode,
      'Landmark': project.location.landmark || '',
      'Total Plot Count': project.totalPlotCount,
      'Available Plot Count': project.availablePlotCount,
      'Status': project.status,
      'Description': project.description || '',
      'Amenities': project.amenities ? project.amenities.join('; ') : '',
      'Start Date': project.startDate ? new Date(project.startDate).toLocaleDateString() : '',
      'Expected Completion': project.expectedCompletionDate ? new Date(project.expectedCompletionDate).toLocaleDateString() : '',
      'Language': project.language,
      'Created Date': new Date(project.createdAt).toLocaleDateString(),
      'Created By': project.createdBy.name,
      'Approvals Count': project.approvals ? project.approvals.length : 0,
      'Approvals': project.approvals ? project.approvals.map(a => `${a.approvalType} (${a.authority})`).join('; ') : ''
    }));

    const csv = convertToCSV(csvData);

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', `attachment; filename="projects_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export projects error:', error);
    res.status(500).json({ message: 'Server error while exporting projects' });
  }
});

// @route   GET /api/export/all
// @desc    Export all data to multiple CSV files (zip)
// @access  Private (Broker/Builder)
router.get('/all', [auth, isBrokerOrBuilder], async (req, res) => {
  try {
    // This would require additional setup for creating zip files
    // For now, return information about available exports
    const availableExports = [
      {
        name: 'Properties',
        endpoint: '/api/export/properties',
        description: 'Export all your properties data'
      },
      {
        name: 'Customers',
        endpoint: '/api/export/customers',
        description: 'Export all your customers data'
      },
      {
        name: 'Deals',
        endpoint: '/api/export/deals',
        description: 'Export all your deals data'
      }
    ];

    if (req.user.role === 'Builder') {
      availableExports.push({
        name: 'Projects',
        endpoint: '/api/export/projects',
        description: 'Export all your projects data'
      });
    }

    res.json({
      message: 'Available export endpoints',
      exports: availableExports,
      note: 'Use individual endpoints to download CSV files'
    });
  } catch (error) {
    console.error('Export all error:', error);
    res.status(500).json({ message: 'Server error while fetching export options' });
  }
});

module.exports = router;