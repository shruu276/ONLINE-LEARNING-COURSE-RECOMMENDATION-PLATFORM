const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    default: ''
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  order: {
    type: Number,
    required: true
  }
});

const QuizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  questions: [
    {
      question: {
        type: String,
        required: true
      },
      options: {
        type: [String],
        required: true
      },
      answerIndex: {
        type: Number,
        required: true
      }
    }
  ],
  passPct: {
    type: Number,
    default: 70
  }
});

const CourseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a course title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a course description']
  },
  category: {
    type: String,
    required: [true, 'Please add a category (e.g. Web Development, AI, Data Science, Cybersecurity)'],
    trim: true
  },
  level: {
    type: String,
    required: [true, 'Please add a level (Beginner, Intermediate, Advanced)'],
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  skillsCovered: {
    type: [String],
    default: []
  },
  tags: {
    type: [String],
    default: []
  },
  thumbUrl: {
    type: String,
    default: ''
  },
  author: {
    type: String,
    default: 'Dr. Jane Doe'
  },
  lessons: [LessonSchema],
  quizzes: [QuizSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Course', CourseSchema);
