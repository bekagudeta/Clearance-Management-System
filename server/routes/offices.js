import express from 'express';
import { body, validationResult } from 'express-validator';
import Office from '../models/Office.js';
import User from '../models/User.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get all offices (admin only)
router.get('/', [
  authenticateToken,
  authorizeRoles('admin')
], async (req, res) => {
  try {
    const offices = await Office.find()
      .populate('assignedStaff', 'name email department')
      .sort({ order: 1 });

    res.status(200).json({
      success: true,
      data: offices
    });
  } catch (error) {
    console.error('Get offices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching offices'
    });
  }
});

// Create new office (admin only)
router.post('/', [
  authenticateToken,
  authorizeRoles('admin'),
  body('name').notEmpty().withMessage('Office name is required'),
  body('assignedStaff').isMongoId().withMessage('Valid staff ID is required'),
  body('order').isInt({ min: 1 }).withMessage('Order must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { name, assignedStaff, order, description } = req.body;

    // Check if assigned staff exists and is a staff member
    const staff = await User.findById(assignedStaff);
    if (!staff || staff.role !== 'staff') {
      return res.status(400).json({
        success: false,
        message: 'Invalid staff assignment'
      });
    }

    // Check if order already exists
    const existingOffice = await Office.findOne({ order });
    if (existingOffice) {
      return res.status(400).json({
        success: false,
        message: 'Order number already exists'
      });
    }

    const office = new Office({
      name,
      assignedStaff,
      order,
      description
    });

    await office.save();
    await office.populate('assignedStaff', 'name email department');

    res.status(201).json({
      success: true,
      message: 'Office created successfully',
      data: office
    });
  } catch (error) {
    console.error('Create office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating office'
    });
  }
});

// Update office (admin only)
router.put('/:officeId', [
  authenticateToken,
  authorizeRoles('admin'),
  body('name').optional().notEmpty().withMessage('Office name cannot be empty'),
  body('assignedStaff').optional().isMongoId().withMessage('Valid staff ID is required'),
  body('order').optional().isInt({ min: 1 }).withMessage('Order must be a positive integer'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { officeId } = req.params;
    const updates = req.body;

    // If updating assigned staff, validate they exist and are staff
    if (updates.assignedStaff) {
      const staff = await User.findById(updates.assignedStaff);
      if (!staff || staff.role !== 'staff') {
        return res.status(400).json({
          success: false,
          message: 'Invalid staff assignment'
        });
      }
    }

    // If updating order, check it doesn't conflict
    if (updates.order) {
      const existingOffice = await Office.findOne({ 
        order: updates.order,
        _id: { $ne: officeId }
      });
      if (existingOffice) {
        return res.status(400).json({
          success: false,
          message: 'Order number already exists'
        });
      }
    }

    const office = await Office.findByIdAndUpdate(
      officeId,
      updates,
      { new: true, runValidators: true }
    ).populate('assignedStaff', 'name email department');

    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Office updated successfully',
      data: office
    });
  } catch (error) {
    console.error('Update office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating office'
    });
  }
});

// Delete office (admin only) - soft delete
router.delete('/:officeId', [
  authenticateToken,
  authorizeRoles('admin')
], async (req, res) => {
  try {
    const { officeId } = req.params;

    const office = await Office.findByIdAndUpdate(
      officeId,
      { status: 'inactive' },
      { new: true }
    );

    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Office deactivated successfully'
    });
  } catch (error) {
    console.error('Delete office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deactivating office'
    });
  }
});

// Get office by ID (admin only)
router.get('/:officeId', [
  authenticateToken,
  authorizeRoles('admin')
], async (req, res) => {
  try {
    const { officeId } = req.params;

    const office = await Office.findById(officeId)
      .populate('assignedStaff', 'name email department');

    if (!office) {
      return res.status(404).json({
        success: false,
        message: 'Office not found'
      });
    }

    res.status(200).json({
      success: true,
      data: office
    });
  } catch (error) {
    console.error('Get office error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching office'
    });
  }
});

// Reorder offices (admin only)
router.post('/reorder', [
  authenticateToken,
  authorizeRoles('admin'),
  body('offices').isArray().withMessage('Offices array is required'),
  body('offices.*.officeId').isMongoId().withMessage('Valid office ID is required'),
  body('offices.*.order').isInt({ min: 1 }).withMessage('Order must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { offices } = req.body;

    // Update each office order
    const updatePromises = offices.map(({ officeId, order }) =>
      Office.findByIdAndUpdate(officeId, { order })
    );

    await Promise.all(updatePromises);

    res.status(200).json({
      success: true,
      message: 'Offices reordered successfully'
    });
  } catch (error) {
    console.error('Reorder offices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error reordering offices'
    });
  }
});

export default router;
