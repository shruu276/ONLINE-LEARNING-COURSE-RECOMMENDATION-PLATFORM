const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Completed'],
    default: 'Active'
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  progress: {
    completedLessons: {
      type: [mongoose.Schema.Types.ObjectId], // List of completed lesson IDs
      default: []
    },
    watchTime: {
      type: Number, // Total seconds watched
      default: 0
    }
  },
  quizAttempts: [
    {
      quizId: {
        type: String,
        required: true
      },
      scorePct: {
        type: Number,
        required: true
      },
      passed: {
        type: Boolean,
        required: true
      },
      takenAt: {
        type: Date,
        default: Date.now
      }
    }
  ]
});

// Compound index to prevent duplicate enrollments
EnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', EnrollmentSchema);
