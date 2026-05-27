import React, { useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import { Link } from 'react-router-dom';
import { BookOpen, Award, CheckCircle, Sparkles, AlertCircle, Compass } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [enrollments, setEnrollments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [skillGapRecs, setSkillGapRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch enrollments
        const enrollRes = await api.get('/enrollments');
        if (enrollRes.success) {
          setEnrollments(enrollRes.enrollments);
        }

        // Fetch personalized recommendations
        const recsRes = await api.get('/reco/dashboard?limit=3');
        if (recsRes.success) {
          setRecommendations(resToCourses(recsRes.recommendations));
        }

        // Fetch skill gap recommendations
        const gapRes = await api.get('/reco/skill-gap?limit=3');
        if (gapRes.success) {
          setSkillGapRecs(resToCourses(gapRes.recommendations));
        }
      } catch (err) {
        console.error("Dashboard error:", err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Helper to ensure recommendations are mapped correctly
  const resToCourses = (recs) => {
    return recs.map(r => ({
      ...r,
      _id: r._id || r.id
    }));
  };

  // Metrics
  const enrolledCount = enrollments.length;
  const completedCount = enrollments.filter(e => e.status === 'Completed').length;
  const inProgressCount = enrolledCount - completedCount;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in space-y-8">
        <div className="h-20 bg-slate-900 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-slate-900 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 glass rounded-2xl border border-indigo-950/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 rounded-full blur-3xl opacity-15 pointer-events-none" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Welcome back, {user?.name}! 👋</h1>
          <p className="text-slate-400 text-sm mt-1">Here is a summary of your learning metrics and tailored recommendations.</p>
        </div>
        <Link
          to="/catalog"
          className="mt-4 sm:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all duration-300 flex items-center justify-center space-x-1.5 shadow-lg shadow-indigo-650/20 w-fit cursor-pointer"
        >
          <Compass className="w-4.5 h-4.5" />
          <span>Browse Course Catalog</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass border border-slate-800 p-5 rounded-2xl flex items-center space-x-4">
          <div className="p-3.5 bg-blue-950/60 border border-blue-900 text-blue-400 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Enrolled Courses</p>
            <p className="text-2xl font-bold text-white mt-0.5">{enrolledCount}</p>
          </div>
        </div>

        <div className="glass border border-slate-800 p-5 rounded-2xl flex items-center space-x-4">
          <div className="p-3.5 bg-amber-950/60 border border-amber-900 text-amber-400 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">In Progress</p>
            <p className="text-2xl font-bold text-white mt-0.5">{inProgressCount}</p>
          </div>
        </div>

        <div className="glass border border-slate-800 p-5 rounded-2xl flex items-center space-x-4">
          <div className="p-3.5 bg-emerald-950/60 border border-emerald-900 text-emerald-400 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Completed Courses</p>
            <p className="text-2xl font-bold text-white mt-0.5">{completedCount}</p>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 mb-5 flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span>Resume Your Learning</span>
        </h2>
        {enrollments.length === 0 ? (
          <div className="glass border border-slate-800 rounded-2xl p-10 text-center">
            <p className="text-slate-400">You haven't enrolled in any courses yet.</p>
            <Link
              to="/catalog"
              className="mt-4 inline-block bg-slate-900 border border-slate-800 hover:border-slate-700 text-indigo-400 hover:text-indigo-300 text-sm font-bold px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              Browse and Enroll
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => {
              const course = enrollment.courseId;
              if (!course) return null;
              // Calculate completion pct
              const totalLessons = course.lessons?.length || 0;
              const completedLessons = enrollment.progress?.completedLessons?.length || 0;
              const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

              return (
                <div key={enrollment._id}>
                  <CourseCard course={course} progress={pct} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recommendations Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recommended for You (Hybrid Content + Collaborative) */}
        <div>
          <h2 className="text-xl font-bold text-slate-100 mb-5 flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>Recommended For You</span>
          </h2>
          {recommendations.length === 0 ? (
            <div className="glass border border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-slate-400 text-sm">No recommendations available yet.</p>
              <p className="text-xs text-slate-500 mt-1">Try updating your skills/interests in your profile.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recommendations.map((course) => (
                <div key={course._id} className="glass p-4 rounded-2xl flex items-center space-x-4 border border-slate-850 hover:border-slate-700 transition-all">
                  <img
                    src={course.thumbUrl}
                    alt={course.title}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                  <div className="flex-grow min-w-0">
                    <h4 className="text-sm font-bold text-slate-100 truncate">{course.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{course.category} • {course.level}</p>
                    <span className="inline-block mt-1 text-[10px] text-emerald-400 bg-emerald-950/60 border border-emerald-900 px-2 py-0.5 rounded-md font-semibold">
                      {course.recoReason}
                    </span>
                  </div>
                  <Link
                    to={`/courses/${course._id}`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Skill-Gap Bridge Recommendations */}
        <div>
          <h2 className="text-xl font-bold text-slate-100 mb-5 flex items-center space-x-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <span>Bridge Your Skill Gaps</span>
          </h2>
          {skillGapRecs.length === 0 ? (
            <div className="glass border border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-slate-400 text-sm">Looking good! No skill gaps detected.</p>
              <p className="text-xs text-slate-500 mt-1">Add target interests/skills in your profile to trigger suggestions.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {skillGapRecs.map((course) => (
                <div key={course._id} className="glass p-4 rounded-2xl flex items-center space-x-4 border border-slate-850 hover:border-slate-700 transition-all">
                  <img
                    src={course.thumbUrl}
                    alt={course.title}
                    className="w-16 h-16 rounded-xl object-cover"
                  />
                  <div className="flex-grow min-w-0">
                    <h4 className="text-sm font-bold text-slate-100 truncate">{course.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Category: {course.category}</p>
                    <span className="inline-block mt-1 text-[10px] text-indigo-400 bg-indigo-950/60 border border-indigo-900 px-2 py-0.5 rounded-md font-semibold">
                      {course.recoReason}
                    </span>
                  </div>
                  <Link
                    to={`/courses/${course._id}`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Explore
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
