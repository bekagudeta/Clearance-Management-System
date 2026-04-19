import express from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// Login route
router.post('/login', [
  body('identifier').notEmpty().withMessage('Student ID or email is required'),
  body('password').notEmpty().withMessage('Password is required')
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

    const { identifier, password } = req.body;

    // Find user by email or studentId across all roles
    let user = await User.findOne({ 
      $or: [
        { studentId: identifier },
        { email: identifier.toLowerCase() }
      ],
      isActive: true
    }).populate('assignedOffice');

    // If no user found in database, check for admin credentials from .env
    if (!user && identifier.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase() && password === process.env.ADMIN_PASSWORD) {
      // Create virtual admin user
      user = {
        _id: 'admin',
        name: 'System Admin',
        email: process.env.ADMIN_EMAIL,
        role: 'admin',
        studentId: null,
        department: null,
        assignedOffice: null
      };
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Please login with correct email and password.'
      });
    }

    // Check password for database users
    if (user._id !== 'admin') {
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Please login with correct email and password.'
        });
      }
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          department: user.department,
          assignedOffice: user.assignedOffice
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: req.user
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile'
    });
  }
});

// Logout (client-side token removal, but we can track if needed)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a real implementation, you might want to invalidate the token
    // For now, we'll just return success
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
});

export default router;
