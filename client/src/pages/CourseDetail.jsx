import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import CourseCard from '../components/CourseCard';
import { 
  PlayCircle, CheckCircle, Award, BookOpen, AlertTriangle, 
  HelpCircle, ChevronRight, Lock, Sparkles, GraduationCap, X 
} from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [similarCourses, setSimilarCourses] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Enrollment state changes
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isCompletingLesson, setIsCompletingLesson] = useState(false);

  // Quiz Modal States
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);

  // Fetch course details, enrollment status, and similar courses
  useEffect(() => {
    const fetchCourseData = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        // Fetch course
        const res = await api.get(`/courses/${id}`);
        if (res.success) {
          setCourse(res.course);
          
          // Set first lesson active by default
          if (res.course.lessons && res.course.lessons.length > 0) {
            setActiveLesson(res.course.lessons[0]);
          }

          // Set active quiz if available
          if (res.course.quizzes && res.course.quizzes.length > 0) {
            setSelectedQuiz(res.course.quizzes[0]);
          }
        }

        // Fetch user enrollment
        const enrollRes = await api.get('/enrollments');
        if (enrollRes.success) {
          const match = enrollRes.enrollments.find(e => e.courseId && e.courseId._id === id);
          setEnrollment(match || null);
        }

        // Fetch similar courses
        const similarRes = await api.get(`/reco/similar/${id}`);
        if (similarRes.success) {
          setSimilarCourses(similarRes.recommendations.map(r => ({
            ...r,
            _id: r._id || r.id
          })));
        }
      } catch (err) {
        setErrorMsg(err.message || 'Error fetching course details');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [id]);

  const handleEnroll = async () => {
    setIsEnrolling(true);
    try {
      const res = await api.post('/enrollments', { courseId: id });
      if (res.success) {
        setEnrollment(res.enrollment);
        // Refresh enrollments in window
        window.location.reload();
      }
    } catch (err) {
      alert(err.message || 'Failed to enroll');
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleCompleteLesson = async () => {
    if (!enrollment || !activeLesson || isCompletingLesson) return;
    setIsCompletingLesson(true);
    try {
      const res = await api.post('/progress/lesson', {
        courseId: id,
        lessonId: activeLesson._id
      });
      if (res.success) {
        // Update local enrollment details
        setEnrollment({
          ...enrollment,
          progress: {
            ...enrollment.progress,
            completedLessons: res.completedLessons
          },
          status: res.status
        });
      }
    } catch (err) {
      alert(err.message || 'Failed to update lesson completion');
    } finally {
      setIsCompletingLesson(false);
    }
  };

  const handleQuizOptionSelect = (qIdx, optIdx) => {
    setQuizAnswers({
      ...quizAnswers,
      [qIdx]: optIdx
    });
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (!selectedQuiz || isSubmittingQuiz) return;
    
    // Check if all questions are answered
    const totalQuestions = selectedQuiz.questions.length;
    const answeredCount = Object.keys(quizAnswers).length;
    if (answeredCount < totalQuestions) {
      alert("Please answer all questions before submitting.");
      return;
    }

    setIsSubmittingQuiz(true);
    try {
      // Map quizAnswers object to array of answers matching question indices
      const answersArr = [];
      for (let i = 0; i < totalQuestions; i++) {
        answersArr.push(quizAnswers[i]);
      }

      const res = await api.post('/progress/quiz', {
        courseId: id,
        quizId: selectedQuiz._id,
        answers: answersArr
      });

      if (res.success) {
        setQuizResult(res);
        // Sync enrollment quiz attempts
        setEnrollment({
          ...enrollment,
          quizAttempts: res.quizAttempts
        });
      }
    } catch (err) {
      alert(err.message || 'Quiz submission failed');
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  const closeQuizModal = () => {
    setShowQuizModal(false);
    setQuizAnswers({});
    setQuizResult(null);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 animate-pulse space-y-6">
        <div className="h-60 bg-slate-900 rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-96 bg-slate-900 rounded-2xl" />
          <div className="h-96 bg-slate-900 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white">Course details not available</h2>
        <p className="text-slate-400 mt-1">{errorMsg}</p>
        <Link to="/catalog" className="mt-6 inline-block bg-indigo-600 px-5 py-2.5 rounded-xl font-semibold">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isEnrolled = !!enrollment;
  const isLessonCompleted = (lessonId) => {
    return enrollment?.progress?.completedLessons?.some(id => id.toString() === lessonId.toString());
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fade-in space-y-10">
      
      {/* Course Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden glass border border-slate-800 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600 rounded-full blur-3xl opacity-10 pointer-events-none" />
        
        <div className="space-y-4 max-w-3xl">
          <span className="bg-indigo-950/60 border border-indigo-900 text-indigo-300 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {course.category}
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight leading-tight">
            {course.title}
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">{course.description}</p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-400 pt-2">
            <span className="flex items-center space-x-1">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Instructor: **{course.author}**</span>
            </span>
            <span>•</span>
            <span>Level: **{course.level}**</span>
            <span>•</span>
            <span>Lessons: **{course.lessons?.length || 0}**</span>
          </div>
        </div>

        {/* Enrollment CTA Block */}
        <div className="flex-shrink-0">
          {!isEnrolled ? (
            <button
              onClick={handleEnroll}
              disabled={isEnrolling}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-8 py-4 rounded-2xl transition-all duration-300 glow-primary cursor-pointer disabled:opacity-50 text-base"
            >
              {isEnrolling ? 'Enrolling...' : 'Enroll in Course'}
            </button>
          ) : (
            <div className="bg-emerald-950/45 border border-emerald-900/60 p-4 rounded-2xl flex items-center space-x-3 text-emerald-300 text-sm">
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="font-bold">You are enrolled!</p>
                <p className="text-xs text-slate-400 mt-0.5">Status: {enrollment.status}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Course Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Pane: Video player & Lesson Description */}
        <div className="lg:col-span-2 space-y-6">
          {!isEnrolled ? (
            // Locked preview layout
            <div className="glass border border-slate-800 rounded-2xl p-10 text-center space-y-4 flex flex-col items-center justify-center min-h-[360px]">
              <Lock className="w-12 h-12 text-indigo-400 animate-bounce" />
              <h3 className="text-xl font-bold text-slate-200">Syllabus Locked</h3>
              <p className="text-slate-400 max-w-md text-sm">
                Please click 'Enroll in Course' above to access lessons, play video materials, and unlock interactive quizzes.
              </p>
            </div>
          ) : activeLesson ? (
            // Full Player View
            <div className="space-y-6">
              {/* Fake Video Player Container */}
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-slate-900 group shadow-2xl flex items-center justify-center">
                {activeLesson.videoUrl ? (
                  <video
                    src={activeLesson.videoUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center space-y-3">
                    <PlayCircle className="w-16 h-16 text-indigo-500 mx-auto" />
                    <p className="text-slate-400 text-xs">Video content loading...</p>
                  </div>
                )}
                
                {/* Overlay indicating title */}
                <div className="absolute top-4 left-4 bg-slate-950/80 border border-slate-800/50 px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-md opacity-80 text-slate-200">
                  Playing: {activeLesson.title}
                </div>
              </div>

              {/* Lesson Description & Details */}
              <div className="glass border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-100">{activeLesson.title}</h3>
                  
                  {/* Mark as complete button */}
                  {isLessonCompleted(activeLesson._id) ? (
                    <span className="flex items-center space-x-1 text-xs text-emerald-400 font-bold bg-emerald-950/65 px-3 py-1.5 rounded-full border border-emerald-900">
                      <CheckCircle className="w-4 h-4" />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <button
                      onClick={handleCompleteLesson}
                      disabled={isCompletingLesson}
                      className="bg-indigo-650 hover:bg-indigo-650/80 text-slate-200 hover:text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer transition-colors border border-indigo-900"
                    >
                      {isCompletingLesson ? 'Updating...' : 'Mark as Complete'}
                    </button>
                  )}
                </div>

                {/* Lesson Body Markdown rendering (simulated) */}
                <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4 pt-4 border-t border-slate-800">
                  <div className="whitespace-pre-line">{activeLesson.content}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-8 text-center text-slate-400">
              No lessons available in this course.
            </div>
          )}
        </div>

        {/* Right Pane: Syllabus listing */}
        <div className="space-y-6">
          <div className="glass border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center space-x-2 pb-3 border-b border-slate-800">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>Course Syllabus</span>
            </h3>

            <div className="space-y-2.5">
              {course.lessons?.map((lesson, idx) => {
                const isSelected = activeLesson?._id === lesson._id;
                const completed = isEnrolled && isLessonCompleted(lesson._id);

                return (
                  <button
                    key={lesson._id}
                    onClick={() => isEnrolled && setActiveLesson(lesson)}
                    disabled={!isEnrolled}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                      !isEnrolled 
                        ? 'bg-slate-900/40 border-slate-900 text-slate-600 cursor-not-allowed'
                        : isSelected
                        ? 'bg-indigo-950/60 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950/40 border-slate-850 text-slate-300 hover:border-slate-700 hover:bg-slate-900 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {completed ? (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <PlayCircle className={`w-4.5 h-4.5 flex-shrink-0 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                      )}
                      <span className="text-xs font-semibold truncate">
                        {idx + 1}. {lesson.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 flex-shrink-0">
                      {Math.round(lesson.duration / 60)} min
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quiz Section */}
            {isEnrolled && selectedQuiz && (
              <div className="pt-4 border-t border-slate-800">
                <button
                  onClick={() => setShowQuizModal(true)}
                  className="w-full bg-slate-900 hover:bg-indigo-950 border border-slate-800 hover:border-indigo-900 text-slate-200 hover:text-indigo-300 font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Take Course Quiz ({selectedQuiz.questions?.length} Questions)</span>
                </button>
                
                {/* Past attempts log */}
                {enrollment.quizAttempts && enrollment.quizAttempts.length > 0 && (
                  <div className="mt-3 text-[11px] text-slate-400 space-y-1 bg-slate-950/40 border border-slate-900 p-2.5 rounded-lg">
                    <p className="font-semibold text-slate-300">Previous Quiz Attempts:</p>
                    {enrollment.quizAttempts.map((attempt, i) => (
                      <div key={i} className="flex justify-between">
                        <span>Attempt {i+1}</span>
                        <span className={attempt.passed ? 'text-emerald-400 font-semibold' : 'text-rose-400'}>
                          {attempt.scorePct}% ({attempt.passed ? 'Passed' : 'Failed'})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Quiz Modal */}
      {showQuizModal && selectedQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass max-w-2xl w-full rounded-2xl border border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div className="flex items-center space-x-2 text-indigo-400">
                <GraduationCap className="w-6 h-6" />
                <h3 className="text-lg font-bold text-slate-100">{selectedQuiz.title}</h3>
              </div>
              <button onClick={closeQuizModal} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {!quizResult ? (
                <form onSubmit={handleQuizSubmit} className="space-y-6">
                  {selectedQuiz.questions.map((question, qIdx) => (
                    <div key={qIdx} className="space-y-3">
                      <p className="text-sm font-bold text-slate-200">
                        Q{qIdx + 1}. {question.question}
                      </p>
                      <div className="grid grid-cols-1 gap-2">
                        {question.options.map((option, optIdx) => {
                          const isSelected = quizAnswers[qIdx] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleQuizOptionSelect(qIdx, optIdx)}
                              className={`text-left text-xs py-3 px-4 rounded-xl border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-950/60 border-indigo-500 text-indigo-300 font-bold'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-850'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={isSubmittingQuiz}
                    className="w-full bg-indigo-650 hover:bg-indigo-650/80 text-white font-extrabold py-3.5 rounded-xl cursor-pointer transition-colors mt-6 text-sm disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    <span>{isSubmittingQuiz ? 'Submitting...' : 'Submit Answers'}</span>
                  </button>
                </form>
              ) : (
                // Quiz Result Display
                <div className="text-center py-6 space-y-5">
                  <div className="inline-block p-4 rounded-full bg-slate-900 border border-slate-800">
                    <Award className={`w-12 h-12 ${quizResult.passed ? 'text-emerald-400 animate-bounce' : 'text-rose-400'}`} />
                  </div>
                  
                  <div className="space-y-1">
                    <h4 className="text-xl font-bold text-slate-200">
                      {quizResult.passed ? 'Congratulations! You Passed! 🎉' : 'Quiz Attempt Failed 😔'}
                    </h4>
                    <p className="text-slate-400 text-sm">
                      You scored **{quizResult.scorePct}%** ({quizResult.correctCount} / {quizResult.totalCount} correct)
                    </p>
                    <p className="text-xs text-indigo-400 mt-1">
                      Passing Threshold is {selectedQuiz.passPct}%
                    </p>
                  </div>

                  <div className="pt-6 border-t border-slate-800 flex space-x-4">
                    <button
                      onClick={() => { setQuizResult(null); setQuizAnswers({}); }}
                      className="flex-1 bg-slate-900 hover:bg-slate-850 text-slate-300 font-bold py-3 rounded-xl border border-slate-800 cursor-pointer"
                    >
                      Try Again
                    </button>
                    <button
                      onClick={closeQuizModal}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl cursor-pointer"
                    >
                      Close Quiz
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Similar Courses (Recommendations) */}
      <div className="pt-8 border-t border-slate-900">
        <h2 className="text-xl font-bold text-slate-100 mb-6 flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
          <span>Because you watched this course (Similar Courses)</span>
        </h2>
        {similarCourses.length === 0 ? (
          <p className="text-slate-500 text-sm">No similar courses available at the moment.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarCourses.map(similarCourse => (
              <div key={similarCourse._id}>
                <CourseCard course={similarCourse} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
