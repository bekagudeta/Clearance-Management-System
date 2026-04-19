import express from 'express';
import { body, validationResult } from 'express-validator';
import Clearance from '../models/Clearance.js';
import Office from '../models/Office.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Create new clearance request (students only)
router.post('/request', [
  authenticateToken,
  authorizeRoles('student'),
  body('reason').isIn(['graduation', 'withdrawal', 'transfer', 'other']).withMessage('Invalid reason'),
  body('otherReason').if(body('reason').equals('other')).notEmpty().withMessage('Other reason is required when reason is "other"')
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

    const { reason, otherReason } = req.body;

    // Check if student already has an active clearance request
    const existingClearance = await Clearance.findOne({
      student: req.user._id,
      overallStatus: { $in: ['in_progress'] }
    });

    if (existingClearance) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active clearance request'
      });
    }

    // Get all active offices in order
    const offices = await Office.find({ status: 'active' }).sort({ order: 1 });

    if (offices.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active offices found for clearance process'
      });
    }

    // Create clearance steps for each office
    const steps = offices.map(office => ({
      office: office._id,
      status: 'pending',
      remarks: '-'
    }));

    const clearance = new Clearance({
      student: req.user._id,
      reason,
      otherReason: reason === 'other' ? otherReason : undefined,
      steps
    });

    await clearance.save();
    await clearance.populate(['student', 'steps.office', 'steps.processedBy']);

    res.status(201).json({
      success: true,
      message: 'Clearance request created successfully',
      data: clearance
    });
  } catch (error) {
    console.error('Create clearance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating clearance request'
    });
  }
});

// Get student's clearance requests
router.get('/my-requests', [
  authenticateToken,
  authorizeRoles('student')
], async (req, res) => {
  try {
    const clearances = await Clearance.find({ student: req.user._id })
      .populate('steps.office')
      .populate('steps.processedBy')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: clearances
    });
  } catch (error) {
    console.error('Get student clearances error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching clearance requests'
    });
  }
});

// Get pending requests for office staff
router.get('/pending', [
  authenticateToken,
  authorizeRoles('staff', 'registrar', 'admin')
], async (req, res) => {
  try {
    const { status = 'pending', search = '' } = req.query;

    let matchQuery = {};
    
    // For staff, only show requests for their office
    if (req.user.role === 'staff') {
      matchQuery['steps.office'] = req.user.assignedOffice._id;
    }

    // Filter by status
    if (status !== 'all') {
      matchQuery['steps.status'] = status;
    }

    // Search by student name or ID
    if (search) {
      matchQuery['$or'] = [
        { 'student.name': { $regex: search, $options: 'i' } },
        { 'student.studentId': { $regex: search, $options: 'i' } }
      ];
    }

    const clearances = await Clearance.aggregate([
      { $unwind: '$steps' },
      { $match: matchQuery },
      {
        $lookup: {
          from: 'users',
          localField: 'student',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $lookup: {
          from: 'offices',
          localField: 'steps.office',
          foreignField: '_id',
          as: 'steps.office'
        }
      },
      { $unwind: '$steps.office' },
      {
        $group: {
          _id: '$_id',
          student: { $first: '$student' },
          requestDate: { $first: '$requestDate' },
          reason: { $first: '$reason' },
          otherReason: { $first: '$otherReason' },
          overallStatus: { $first: '$overallStatus' },
          steps: { $push: '$steps' }
        }
      },
      { $sort: { requestDate: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: clearances
    });
  } catch (error) {
    console.error('Get pending clearances error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching pending clearances'
    });
  }
});

// Approve/reject clearance step
router.patch('/:clearanceId/steps/:stepId', [
  authenticateToken,
  authorizeRoles('staff', 'registrar', 'admin'),
  body('action').isIn(['approve', 'reject']).withMessage('Invalid action'),
  body('rejectionReason').if(body('action').equals('reject')).notEmpty().withMessage('Rejection reason is required')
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

    const { clearanceId, stepId } = req.params;
    const { action, rejectionReason } = req.body;

    const clearance = await Clearance.findById(clearanceId).populate('steps.office');
    
    if (!clearance) {
      return res.status(404).json({
        success: false,
        message: 'Clearance request not found'
      });
    }

    // Find the specific step
    const step = clearance.steps.id(stepId);
    if (!step) {
      return res.status(404).json({
        success: false,
        message: 'Clearance step not found'
      });
    }

    // Check permissions
    if (req.user.role === 'staff' && step.office._id.toString() !== req.user.assignedOffice._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only process requests for your assigned office'
      });
    }

    // Update step
    step.status = action === 'approve' ? 'approved' : 'rejected';
    step.processedBy = req.user._id;
    step.processedDate = new Date();
    
    if (action === 'reject') {
      step.rejectionReason = rejectionReason;
      step.remarks = rejectionReason;
    } else {
      step.remarks = 'Approved';
    }

    // Calculate overall status
    clearance.calculateOverallStatus();
    await clearance.save();

    await clearance.populate(['student', 'steps.office', 'steps.processedBy']);

    res.status(200).json({
      success: true,
      message: `Clearance step ${action}d successfully`,
      data: clearance
    });
  } catch (error) {
    console.error('Update clearance step error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating clearance step'
    });
  }
});

// Generate final clearance document
router.get('/:clearanceId/document', [
  authenticateToken,
  authorizeRoles('student', 'admin')
], async (req, res) => {
  try {
    const clearance = await Clearance.findById(req.params.clearanceId)
      .populate('student')
      .populate('steps.office')
      .populate('steps.processedBy');

    if (!clearance) {
      return res.status(404).json({
        success: false,
        message: 'Clearance request not found'
      });
    }

    // Check permissions
    if (req.user.role === 'student' && clearance.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if all steps are approved
    const allApproved = clearance.steps.every(step => step.status === 'approved');
    if (!allApproved) {
      return res.status(400).json({
        success: false,
        message: 'Clearance is not completed yet'
      });
    }

    // Mark document as generated
    clearance.finalDocumentGenerated = true;
    await clearance.save();

    res.status(200).json({
      success: true,
      message: 'Clearance document generated successfully',
      data: {
        clearance,
        documentUrl: `/api/clearance/${clearance._id}/download`
      }
    });
  } catch (error) {
    console.error('Generate document error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating document'
    });
  }
});

export default router;
