import express from 'express';
import Clearance from '../models/Clearance.js';
import User from '../models/User.js';
import Office from '../models/Office.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get clearance statistics (admin and registrar)
router.get('/statistics', [
  authenticateToken,
  authorizeRoles('admin', 'registrar')
], async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter.requestDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Overall statistics
    const totalClearances = await Clearance.countDocuments(dateFilter);
    const completedClearances = await Clearance.countDocuments({
      ...dateFilter,
      overallStatus: 'completed'
    });
    const inProgressClearances = await Clearance.countDocuments({
      ...dateFilter,
      overallStatus: 'in_progress'
    });

    // Office-wise statistics
    const officeStats = await Clearance.aggregate([
      { $unwind: '$steps' },
      { $match: dateFilter },
      {
        $group: {
          _id: '$steps.office',
          total: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'approved'] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'rejected'] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'pending'] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'offices',
          localField: '_id',
          foreignField: '_id',
          as: 'office'
        }
      },
      { $unwind: '$office' },
      { $sort: { 'office.order': 1 } }
    ]);

    // Reason-wise statistics
    const reasonStats = await Clearance.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$reason',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Monthly trends
    const monthlyTrends = await Clearance.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$requestDate' },
            month: { $month: '$requestDate' }
          },
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$overallStatus', 'completed'] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          total: totalClearances,
          completed: completedClearances,
          inProgress: inProgressClearances,
          completionRate: totalClearances > 0 ? Math.round((completedClearances / totalClearances) * 100) : 0
        },
        officeStats,
        reasonStats,
        monthlyTrends
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
});

// Get detailed clearance report (admin and registrar)
router.get('/clearances', [
  authenticateToken,
  authorizeRoles('admin', 'registrar')
], async (req, res) => {
  try {
    const { 
      status = 'all', 
      reason = 'all', 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10,
      search = ''
    } = req.query;

    let matchQuery = {};

    // Date filter
    if (startDate && endDate) {
      matchQuery.requestDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Status filter
    if (status !== 'all') {
      matchQuery.overallStatus = status;
    }

    // Reason filter
    if (reason !== 'all') {
      matchQuery.reason = reason;
    }

    // Search filter
    if (search) {
      matchQuery.$or = [
        { 'student.name': { $regex: search, $options: 'i' } },
        { 'student.studentId': { $regex: search, $options: 'i' } }
      ];
    }

    const clearances = await Clearance.find(matchQuery)
      .populate('student', 'name studentId department email')
      .populate('steps.office')
      .populate('steps.processedBy', 'name')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Clearance.countDocuments(matchQuery);

    res.status(200).json({
      success: true,
      data: {
        clearances,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get clearances report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching clearances report'
    });
  }
});

// Get office performance report (admin and registrar)
router.get('/office-performance', [
  authenticateToken,
  authorizeRoles('admin', 'registrar')
], async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter['requestDate'] = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const officePerformance = await Clearance.aggregate([
      { $match: dateFilter },
      { $unwind: '$steps' },
      {
        $group: {
          _id: '$steps.office',
          totalRequests: { $sum: 1 },
          approved: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'approved'] }, 1, 0] }
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'rejected'] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$steps.status', 'pending'] }, 1, 0] }
          },
          avgProcessingTime: {
            $avg: {
              $cond: [
                { $and: [
                  { $ne: ['$steps.processedDate', null] },
                  { $ne: ['$steps.status', 'pending'] }
                ]},
                { $subtract: ['$steps.processedDate', '$requestDate'] },
                null
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'offices',
          localField: '_id',
          foreignField: '_id',
          as: 'office'
        }
      },
      { $unwind: '$office' },
      {
        $lookup: {
          from: 'users',
          localField: 'office.assignedStaff',
          foreignField: '_id',
          as: 'assignedStaff'
        }
      },
      { $unwind: '$assignedStaff' },
      {
        $addFields: {
          approvalRate: {
            $cond: [
              { $eq: ['$totalRequests', 0] },
              0,
              { $multiply: [{ $divide: ['$approved', '$totalRequests'] }, 100] }
            ]
          },
          avgProcessingDays: {
            $cond: [
              { $eq: ['$avgProcessingTime', null] },
              0,
              { $divide: ['$avgProcessingTime', 1000 * 60 * 60 * 24] } // Convert to days
            ]
          }
        }
      },
      { $sort: { 'office.order': 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: officePerformance
    });
  } catch (error) {
    console.error('Get office performance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching office performance'
    });
  }
});

// Get student clearance history (for students)
router.get('/my-history', [
  authenticateToken,
  authorizeRoles('student')
], async (req, res) => {
  try {
    const clearances = await Clearance.find({ student: req.user._id })
      .populate('steps.office')
      .populate('steps.processedBy', 'name')
      .sort({ requestDate: -1 });

    res.status(200).json({
      success: true,
      data: clearances
    });
  } catch (error) {
    console.error('Get student history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching clearance history'
    });
  }
});

// Export report data (admin only)
router.get('/export', [
  authenticateToken,
  authorizeRoles('admin')
], async (req, res) => {
  try {
    const { format = 'json', type = 'clearances', startDate, endDate } = req.query;

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter.requestDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    let data;
    switch (type) {
      case 'clearances':
        data = await Clearance.find(dateFilter)
          .populate('student', 'name studentId department email')
          .populate('steps.office')
          .populate('steps.processedBy', 'name')
          .sort({ requestDate: -1 });
        break;
      
      case 'users':
        data = await User.find({ isActive: true })
          .populate('assignedOffice')
          .sort({ createdAt: -1 });
        break;
      
      case 'offices':
        data = await Office.find()
          .populate('assignedStaff', 'name email department')
          .sort({ order: 1 });
        break;
      
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid export type'
        });
    }

    if (format === 'csv') {
      // Convert to CSV format (simplified)
      const csv = convertToCSV(data, type);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_report.csv`);
      res.send(csv);
    } else {
      res.status(200).json({
        success: true,
        data
      });
    }
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error exporting report'
    });
  }
});

// Helper function to convert data to CSV
function convertToCSV(data, type) {
  if (!data || data.length === 0) return '';

  let csv = '';
  
  switch (type) {
    case 'clearances':
      csv = 'Student Name,Student ID,Department,Request Date,Reason,Overall Status,Progress\n';
      data.forEach(clearance => {
        const progress = Math.round((clearance.steps.filter(s => s.status === 'approved').length / clearance.steps.length) * 100);
        csv += `"${clearance.student?.name || 'N/A'}","${clearance.student?.studentId || 'N/A'}","${clearance.student?.department || 'N/A'}","${clearance.requestDate}","${clearance.reason}","${clearance.overallStatus}","${progress}%"\n`;
      });
      break;
    
    case 'users':
      csv = 'Name,Email,Role,Department,Student ID,Status\n';
      data.forEach(user => {
        csv += `"${user.name}","${user.email}","${user.role}","${user.department || 'N/A'}","${user.studentId || 'N/A'}","${user.isActive ? 'Active' : 'Inactive'}"\n`;
      });
      break;
    
    case 'offices':
      csv = 'Office Name,Assigned Staff,Status,Order\n';
      data.forEach(office => {
        csv += `"${office.name}","${office.assignedStaff?.name || 'N/A'}","${office.status}","${office.order}"\n`;
      });
      break;
  }
  
  return csv;
}

export default router;
