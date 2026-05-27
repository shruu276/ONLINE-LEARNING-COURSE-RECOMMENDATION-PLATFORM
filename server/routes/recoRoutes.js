const express = require('express');
const router = express.Router();
const {
  getDashboardRecommendations,
  getSimilarRecommendations,
  getSkillGapRecommendations
} = require('../controllers/recoController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // All recommendation routes require login

router.get('/dashboard', getDashboardRecommendations);
router.get('/similar/:courseId', getSimilarRecommendations);
router.get('/skill-gap', getSkillGapRecommendations);

module.exports = router;
