const { getHybridRecommendations } = require('../utils/recoEngine');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get dashboard personalized recommendations for the user
// @route   GET /api/reco/dashboard
// @access  Private
exports.getDashboardRecommendations = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 6;
    const recommendations = await getHybridRecommendations(req.user, limit);
    res.json({ success: true, count: recommendations.length, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get recommendations similar to a specific course (e.g. "Because you watched...")
// @route   GET /api/reco/similar/:courseId
// @access  Private
exports.getSimilarRecommendations = async (req, res) => {
  try {
    const { courseId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit) : 4;

    const currentCourse = await Course.findById(courseId);
    if (!currentCourse) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    // Exclude currently enrolled courses from recommendation
    const userEnrollments = await Enrollment.find({ userId: req.user._id });
    const enrolledCourseIds = userEnrollments.map(e => e.courseId.toString());

    // Fetch all courses in the catalog that the user is NOT enrolled in and is not the current course
    const availableCourses = await Course.find({
      _id: { $nin: [...enrolledCourseIds, courseId] }
    });

    // Score based on Jaccard similarity of tags/skills and same category
    const scoredCourses = availableCourses.map(course => {
      let score = 0;

      // Match category
      if (course.category.toLowerCase() === currentCourse.category.toLowerCase()) {
        score += 3;
      }

      // Jaccard similarity on tags
      const setA = new Set(currentCourse.tags.map(t => t.toLowerCase()));
      const setB = new Set(course.tags.map(t => t.toLowerCase()));
      const intersection = new Set([...setA].filter(x => setB.has(x)));
      const union = new Set([...setA, ...setB]);
      
      const tagJaccard = union.size > 0 ? intersection.size / union.size : 0;
      score += tagJaccard * 5;

      return { course, score };
    });

    // Sort and limit
    const recommendations = scoredCourses
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => {
        const courseObj = item.course.toObject();
        courseObj.recoReason = `Related to ${currentCourse.title}`;
        return courseObj;
      });

    res.json({ success: true, count: recommendations.length, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get skill gap recommendations (courses covering skills user does NOT possess yet)
// @route   GET /api/reco/skill-gap
// @access  Private
exports.getSkillGapRecommendations = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 4;
    const user = req.user;

    // Get user enrollments
    const userEnrollments = await Enrollment.find({ userId: user._id });
    const enrolledCourseIds = userEnrollments.map(e => e.courseId.toString());

    // Fetch all courses user is not enrolled in
    const availableCourses = await Course.find({ _id: { $nin: enrolledCourseIds } });

    // Compare available course skills covered against user's skills
    const userSkillsSet = new Set(user.skills.map(s => s.toLowerCase().trim()));

    const scoredCourses = availableCourses.map(course => {
      // Find skills in course that the user doesn't have yet
      const missingSkills = course.skillsCovered.filter(
        skill => !userSkillsSet.has(skill.toLowerCase().trim())
      );

      // Score is proportional to the number of missing skills it can bridge
      const score = missingSkills.length;

      return { course, score, missingSkills };
    });

    // Filter courses that cover at least 1 missing skill, sort by score descending
    const recommendations = scoredCourses
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => {
        const courseObj = item.course.toObject();
        courseObj.recoReason = `Fills your skill gap: covers ${item.missingSkills.slice(0, 2).join(', ')}`;
        courseObj.missingSkills = item.missingSkills;
        return courseObj;
      });

    res.json({ success: true, count: recommendations.length, recommendations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
