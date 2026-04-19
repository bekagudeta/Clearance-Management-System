import mongoose from 'mongoose';

const clearanceStepSchema = new mongoose.Schema({
  office: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Office',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  remarks: {
    type: String,
    default: '-'
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedDate: {
    type: Date
  },
  rejectionReason: {
    type: String
  }
});

const clearanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  reason: {
    type: String,
    required: [true, 'Reason for clearance is required'],
    enum: ['graduation', 'withdrawal', 'transfer', 'other']
  },
  otherReason: {
    type: String,
    required: function() {
      return this.reason === 'other';
    }
  },
  steps: [clearanceStepSchema],
  overallStatus: {
    type: String,
    enum: ['in_progress', 'completed', 'cancelled'],
    default: 'in_progress'
  },
  completedDate: {
    type: Date
  },
  finalDocumentGenerated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Calculate overall status based on steps
clearanceSchema.methods.calculateOverallStatus = function() {
  const allApproved = this.steps.every(step => step.status === 'approved');
  const anyRejected = this.steps.some(step => step.status === 'rejected');
  
  if (allApproved) {
    this.overallStatus = 'completed';
    this.completedDate = new Date();
  } else if (anyRejected) {
    this.overallStatus = 'in_progress'; // Still in progress until resolved
  } else {
    this.overallStatus = 'in_progress';
  }
  
  return this.overallStatus;
};

// Get progress percentage
clearanceSchema.methods.getProgressPercentage = function() {
  if (this.steps.length === 0) return 0;
  const approvedCount = this.steps.filter(step => step.status === 'approved').length;
  return Math.round((approvedCount / this.steps.length) * 100);
};

export default mongoose.model('Clearance', clearanceSchema);
