const Course = require('../models/Course');
const Interaction = require('../models/Interaction');

// @desc    Get all courses with optional search and filter
// @route   GET /api/courses
// @access  Public
exports.getCourses = async (req, res) => {
  try {
    const { q, category, level } = req.query;
    let query = {};

    // Apply filters
    if (category) {
      query.category = category;
    }
    if (level) {
      query.level = level;
    }

    // Apply search query
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { skillsCovered: { $in: [new RegExp(q, 'i')] } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }

    const courses = await Course.find(query);
    res.json({ success: true, count: courses.length, courses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single course details
// @route   GET /api/courses/:id
// @access  Public (Will log view interaction if userId is present in headers or decoded)
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Log a "view" interaction asynchronously if req.user is set (from optional protect middleware)
    if (req.user) {
      await Interaction.create({
        userId: req.user._id,
        courseId: course._id,
        event: 'view'
      }).catch(err => console.error("Error creating interaction: ", err));
    }

    res.json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create a course
// @route   POST /api/courses
// @access  Private/Instructor/Admin
exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, level, skillsCovered, tags, thumbUrl, author, lessons, quizzes } = req.body;

    const course = await Course.create({
      title,
      description,
      category,
      level,
      skillsCovered: skillsCovered || [],
      tags: tags || [],
      thumbUrl,
      author: author || 'Dr. Jane Doe',
      lessons: lessons || [],
      quizzes: quizzes || []
    });

    res.status(201).json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
