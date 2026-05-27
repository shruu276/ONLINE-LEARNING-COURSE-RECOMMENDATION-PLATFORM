const express = require('express');
const router = express.Router();
const { getCourses, getCourseById, createCourse } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getCourses);
router.get('/:id', protect, getCourseById);
router.post('/', protect, authorize('admin', 'instructor'), createCourse);

module.exports = router;
