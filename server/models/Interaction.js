const mongoose = require('mongoose');

const InteractionSchema = new mongoose.Schema({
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
  event: {
    type: String,
    enum: ['view', 'wishlist', 'enroll', 'start_lesson', 'complete_lesson', 'rate', 'quiz_pass'],
    required: true
  },
  rating: {
    type: Number, // 1 to 5, only if event is 'rate'
    min: 1,
    max: 5
  },
  comment: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Interaction', InteractionSchema);
