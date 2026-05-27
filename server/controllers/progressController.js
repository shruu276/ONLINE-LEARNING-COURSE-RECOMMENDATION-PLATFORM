const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Interaction = require('../models/Interaction');

// @desc    Mark a lesson as completed
// @route   POST /api/progress/lesson
// @access  Private
exports.completeLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;

    const enrollment = await Enrollment.findOne({ userId: req.user._id, courseId });
    if (!enrollment) {
      return res.status(404).json({ success: false, error: 'Enrollment not found for this course' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Check if lesson is valid
    const lessonExists = course.lessons.some(lesson => lesson._id.toString() === lessonId);
    if (!lessonExists) {
      return res.status(400).json({ success: false, error: 'Invalid lesson ID' });
    }

    // Check if already completed
    const alreadyCompleted = enrollment.progress.completedLessons.some(
      id => id.toString() === lessonId
    );

    if (!alreadyCompleted) {
      enrollment.progress.completedLessons.push(lessonId);
      
      // Check if all lessons are now completed
      if (enrollment.progress.completedLessons.length === course.lessons.length) {
        enrollment.status = 'Completed';
        enrollment.completedAt = Date.now();
      }

      await enrollment.save();

      // Log interaction
      await Interaction.create({
        userId: req.user._id,
        courseId,
        event: 'complete_lesson'
      });
    }

    res.json({
      success: true,
      completedLessons: enrollment.progress.completedLessons,
      status: enrollment.status
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Submit quiz answers and evaluate score
// @route   POST /api/progress/quiz
// @access  Private
exports.submitQuiz = async (req, res) => {
  try {
    const { courseId, quizId, answers } = req.body; // answers is array of selected indexes

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Find the specific quiz
    const quiz = course.quizzes.id(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, error: 'Quiz not found' });
    }

    const enrollment = await Enrollment.findOne({ userId: req.user._id, courseId });
    if (!enrollment) {
      return res.status(404).json({ success: false, error: 'Enrollment not found' });
    }

    // Calculate score
    const questions = quiz.questions;
    let correctCount = 0;

    questions.forEach((q, index) => {
      if (answers[index] !== undefined && answers[index] === q.answerIndex) {
        correctCount++;
      }
    });

    const totalCount = questions.length;
    const scorePct = Math.round((correctCount / totalCount) * 100);
    const passed = scorePct >= quiz.passPct;

    // Save attempt in enrollment
    const newAttempt = {
      quizId,
      scorePct,
      passed,
      takenAt: Date.now()
    };

    enrollment.quizAttempts.push(newAttempt);
    await enrollment.save();

    // Log interaction if passed
    if (passed) {
      await Interaction.create({
        userId: req.user._id,
        courseId,
        event: 'quiz_pass'
      });
    }

    res.json({
      success: true,
      scorePct,
      passed,
      correctCount,
      totalCount,
      quizAttempts: enrollment.quizAttempts
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
