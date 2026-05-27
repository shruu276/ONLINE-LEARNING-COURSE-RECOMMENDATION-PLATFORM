const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Interaction = require('../models/Interaction');

// @desc    Enroll user in a course
// @route   POST /api/enrollments
// @access  Private
exports.enrollCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Check if user is already enrolled
    const existingEnrollment = await Enrollment.findOne({
      userId: req.user._id,
      courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({ success: false, error: 'Already enrolled in this course' });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      userId: req.user._id,
      courseId,
      progress: {
        completedLessons: [],
        watchTime: 0
      }
    });

    // Create interaction record
    await Interaction.create({
      userId: req.user._id,
      courseId,
      event: 'enroll'
    });

    res.status(201).json({
      success: true,
      enrollment
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get current user's enrollments
// @route   GET /api/enrollments
// @access  Private
exports.getUserEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user._id })
      .populate('courseId')
      .sort({ enrolledAt: -1 });

    res.json({
      success: true,
      count: enrollments.length,
      enrollments
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
