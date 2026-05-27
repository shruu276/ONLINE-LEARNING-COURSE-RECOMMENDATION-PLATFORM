const express = require('express');
const router = express.Router();
const { enrollCourse, getUserEnrollments } = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All enrollment routes are protected

router.route('/')
  .post(enrollCourse)
  .get(getUserEnrollments);

module.exports = router;
