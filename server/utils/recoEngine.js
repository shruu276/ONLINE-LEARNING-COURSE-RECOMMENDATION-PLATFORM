const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Interaction = require('../models/Interaction');

/**
 * Helper to calculate Jaccard Similarity between two sets (arrays) of strings
 */
const calculateJaccardSimilarity = (arr1, arr2) => {
  if (!arr1 || !arr2 || arr1.length === 0 || arr2.length === 0) return 0;
  const set1 = new Set(arr1.map(s => s.toLowerCase().trim()));
  const set2 = new Set(arr2.map(s => s.toLowerCase().trim()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
};

/**
 * 1. GET CO-OCCURRENCE CANDIDATES (Item-Item Collaborative Filtering)
 * Finds courses that are frequently co-enrolled by users who enrolled in the same courses as the target user.
 */
const getCollaborativeRecommendations = async (userId, enrolledCourseIds) => {
  if (enrolledCourseIds.length === 0) return [];

  // Find all enrollments of other users in the courses the target user has enrolled in
  const siblingEnrollments = await Enrollment.find({
    courseId: { $in: enrolledCourseIds },
    userId: { $ne: userId }
  });

  if (siblingEnrollments.length === 0) return [];

  // Get user IDs of those other users
  const coEnrolledUserIds = siblingEnrollments.map(e => e.userId);

  // Find other courses enrolled by these co-enrolled users
  const otherEnrollments = await Enrollment.find({
    userId: { $in: coEnrolledUserIds },
    courseId: { $notin: enrolledCourseIds } // exclude courses user already enrolled in
  });

  // Count frequencies of each course
  const courseCounts = {};
  otherEnrollments.forEach(e => {
    courseCounts[e.courseId] = (courseCounts[e.courseId] || 0) + 1;
  });

  // Sort by count descending
  const recommendedCourses = Object.keys(courseCounts).map(courseId => ({
    courseId,
    score: courseCounts[courseId]
  })).sort((a, b) => b.score - a.score);

  return recommendedCourses;
};

/**
 * 2. HYBRID RECOMMENDATION ENGINE
 * Combines:
 *  - User interests / category matching
 *  - Skill-gap matching (target interests/skills vs course-covered skills)
 *  - Collaborative co-occurrence
 *  - Fallback to popular courses (Cold start)
 */
const getHybridRecommendations = async (user, limit = 6) => {
  const userId = user._id;

  // Find user's existing enrollments
  const userEnrollments = await Enrollment.find({ userId });
  const enrolledCourseIds = userEnrollments.map(e => e.courseId.toString());

  // Fetch all courses that the user is NOT enrolled in
  const availableCourses = await Course.find({ _id: { $nin: enrolledCourseIds } });

  if (availableCourses.length === 0) {
    return [];
  }

  // Get collaborative filtering candidates
  const collabRecs = await getCollaborativeRecommendations(userId, enrolledCourseIds);
  const collabScores = {};
  collabRecs.forEach(item => {
    collabScores[item.courseId.toString()] = item.score;
  });

  // Score each available course
  const scoredCourses = availableCourses.map(course => {
    let score = 0;
    
    // Feature 1: Category Match (Direct interest)
    // If course category matches user's interests list
    const categoryMatch = user.interests.some(
      interest => interest.toLowerCase() === course.category.toLowerCase()
    );
    if (categoryMatch) {
      score += 5; // Large boost for category match
    }

    // Feature 2: Tags & Skills Cover Jaccard Similarity
    // Compares course tags/skills with user interests/skills
    const tagSimilarity = calculateJaccardSimilarity(course.tags, user.interests);
    const skillSimilarity = calculateJaccardSimilarity(course.skillsCovered, user.skills);
    
    score += tagSimilarity * 4;
    score += skillSimilarity * 4;

    // Feature 3: Skill Gap Analysis
    // Boost courses that cover skills the user does NOT have but has interests in
    const missingCoveredSkills = course.skillsCovered.filter(
      skill => !user.skills.map(s => s.toLowerCase()).includes(skill.toLowerCase())
    );
    // If the course covers missing skills and user matches the category interest, boost it
    if (missingCoveredSkills.length > 0 && categoryMatch) {
      score += missingCoveredSkills.length * 0.5; // Boost per missing skill covered
    }

    // Feature 4: Collaborative score
    const collabScore = collabScores[course._id.toString()] || 0;
    score += collabScore * 3; // Boost based on co-occurrence count

    return {
      course,
      score,
      reasons: {
        categoryMatch,
        tagSimilarityScore: tagSimilarity,
        skillSimilarityScore: skillSimilarity,
        collabScore,
        skillsGainedCount: missingCoveredSkills.length
      }
    };
  });

  // Sort by score descending and return top courses
  const sortedRecs = scoredCourses
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => {
      // Add a dynamic description of why it was recommended
      const courseObj = item.course.toObject();
      let recoReason = "Based on trending courses";
      
      if (item.reasons.collabScore > 0) {
        recoReason = "Students like you also enrolled in this";
      } else if (item.reasons.skillsGainedCount > 0 && item.reasons.categoryMatch) {
        recoReason = `Helps you learn missing skills: ${item.course.skillsCovered.slice(0, 2).join(', ')}`;
      } else if (item.reasons.categoryMatch) {
        recoReason = `Matches your interest in ${item.course.category}`;
      } else if (item.reasons.tagSimilarityScore > 0) {
        recoReason = "Matches your tag preferences";
      }
      
      courseObj.recoReason = recoReason;
      courseObj.recoScore = item.score;
      return courseObj;
    });

  // Cold Start Fallback
  // If scores are 0 or empty list, get popular courses by enrollment count
  const allScoresAreZero = sortedRecs.every(item => item.recoScore === 0);
  if (sortedRecs.length === 0 || allScoresAreZero) {
    const popularCourses = await getPopularCoursesFallback(enrolledCourseIds, limit);
    return popularCourses;
  }

  return sortedRecs;
};

/**
 * Fallback to popular courses (Cold start)
 */
const getPopularCoursesFallback = async (enrolledCourseIds, limit) => {
  // Aggregate enrollments count per course
  const enrollmentAgg = await Enrollment.aggregate([
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  const popCourseIds = enrollmentAgg.map(agg => agg._id.toString());
  
  // Find courses not enrolled, ordered by popularity
  const courses = await Course.find({
    _id: { $nin: enrolledCourseIds }
  });

  // Map popularity index to sort them
  const sortedPop = courses.map(course => {
    const index = popCourseIds.indexOf(course._id.toString());
    const rank = index === -1 ? 999 : index; // if not found, push to bottom
    const courseObj = course.toObject();
    courseObj.recoReason = "Trending on the platform";
    courseObj.recoScore = 1;
    return { courseObj, rank };
  })
  .sort((a, b) => a.rank - b.rank)
  .slice(0, limit)
  .map(item => item.courseObj);

  return sortedPop;
};

module.exports = {
  getHybridRecommendations,
  getCollaborativeRecommendations,
  calculateJaccardSimilarity
};
