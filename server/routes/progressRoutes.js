const express = require('express');
const router = express.Router();
const { completeLesson, submitQuiz } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All progress routes are protected

router.post('/lesson', completeLesson);
router.post('/quiz', submitQuiz);

module.exports = router;
