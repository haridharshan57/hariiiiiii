import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import {
  Star, Play, BookOpen, Clock, FileText, Globe, Award,
  ChevronDown, ChevronRight, User, CornerDownRight, Loader2
} from 'lucide-react';

export const CourseDetails: React.FC = () => {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [course, setCourse] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  
  // Accordion active module tracking
  const [activeModule, setActiveModule] = useState<string>('m1');

  useEffect(() => {
    async function loadCourseDetails() {
      try {
        const fetchedCourse = await api.get(`/courses/${idOrSlug}`);
        setCourse(fetchedCourse);
        
        if (isAuthenticated) {
          const status = await api.get(`/courses/${fetchedCourse._id}/enrollment-status`);
          setIsEnrolled(status.isEnrolled);
          setEnrollment(status.enrollment);
        }
      } catch (err: any) {
        showToast(err.message || 'Error fetching course details', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadCourseDetails();
  }, [idOrSlug, isAuthenticated, showToast]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to enroll in courses', 'info');
      navigate('/login');
      return;
    }

    setEnrolling(true);
    try {
      const data = await api.post(`/courses/${course._id}/enroll`);
      showToast(data.message || 'Successfully enrolled!', 'success');
      setIsEnrolled(true);
      setEnrollment(data.enrollment);
      navigate(`/courses/${course.slug}/learn`);
    } catch (err: any) {
      showToast(err.message || 'Enrollment failed', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">Loading course curriculum...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <p className="text-sm text-slate-400 font-bold">Course syllabus not found.</p>
      </div>
    );
  }

  const reviewBreakdown = [
    { stars: 5, pct: '78%' },
    { stars: 4, pct: '15%' },
    { stars: 3, pct: '5%' },
    { stars: 2, pct: '2%' },
    { stars: 1, pct: '0%' },
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-left min-h-screen pb-24 md:pb-12 transition-colors">
      
      {/* Course Banner (Header) */}
      <section className="bg-slate-900 text-white py-12 md:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 items-start justify-between">
          <div className="space-y-4 max-w-3xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
              <Link to="/catalog" className="hover:underline">Catalog</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link to={`/catalog?category=${course.category}`} className="hover:underline">{course.category}</Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-slate-200 line-clamp-1">{course.title}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight !margin-0">
              {course.title}
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {course.description}
            </p>

            {/* Ratings & Enrolled stats */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-bold text-[10px]">
                {course.level}
              </span>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                <span className="font-black text-slate-200">{course.rating}</span>
                <span className="text-slate-400">({course.reviewsCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1 text-slate-300">
                <BookOpen className="w-4 h-4 text-slate-400" />
                <span>{course.instructor?.studentsCount?.toLocaleString() || 1200} Enrolled Students</span>
              </div>
            </div>

            {/* Instructor Details */}
            <p className="text-xs text-slate-400">
              Created by <span className="font-bold text-slate-200 hover:underline cursor-pointer">{course.instructor.name}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid split layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8 items-start relative">
        
        {/* Left Side Details Content */}
        <div className="flex-1 space-y-8 w-full">
          
          {/* What you'll learn */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">What You'll Learn</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {course.learningOutcomes?.map((outcome: string, idx: number) => (
                <div key={idx} className="flex gap-2.5 items-start">
                  <span className="text-emerald-500 font-bold select-none shrink-0 mt-0.5">✓</span>
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum */}
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">Course Syllabus</h3>
            
            <div className="space-y-2">
              {course.syllabus?.map((mod: any) => (
                <div
                  key={mod.id}
                  className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setActiveModule(activeModule === mod.id ? '' : mod.id)}
                    className="w-full flex justify-between items-center p-5 text-left text-sm font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${activeModule === mod.id ? 'rotate-180' : ''}`} />
                      <span>{mod.title}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-semibold shrink-0 ml-4">{mod.duration}</span>
                  </button>

                  <div className={`transition-all duration-300 overflow-hidden ${activeModule === mod.id ? 'max-h-96' : 'max-h-0'}`}>
                    <div className="border-t border-slate-100 dark:border-slate-800/80 divide-y divide-slate-100 dark:divide-slate-800">
                      {mod.lessons?.map((les: any) => (
                        <div key={les.id} className="p-4 pl-12 flex justify-between items-center text-xs sm:text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                          <div className="flex items-center gap-2">
                            <Play className="w-3.5 h-3.5 text-indigo-500 fill-current" />
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{les.title}</span>
                          </div>
                          <span className="text-slate-400 font-bold">{les.duration}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor profile */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">About the Instructor</h3>
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <img
                src={course.instructor.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(course.instructor.name)}`}
                alt={course.instructor.name}
                className="w-16 h-16 rounded-full object-cover border border-indigo-100"
              />
              <div className="space-y-2">
                <div>
                  <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">{course.instructor.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5 font-semibold">Senior Technical Instructor</p>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {course.instructor.bio}
                </p>
              </div>
            </div>
          </div>

          {/* Reviews Rating Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-base font-black text-slate-800 dark:text-slate-100">Student Reviews</h3>
            
            <div className="flex flex-col md:flex-row gap-8 items-center border-b border-slate-100 dark:border-slate-800 pb-6">
              <div className="text-center space-y-1">
                <h4 className="text-4xl font-black text-slate-800 dark:text-slate-100">{course.rating}</h4>
                <div className="flex gap-0.5 justify-center">
                  {Array(5).fill(null).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-400 font-semibold">Course Rating</p>
              </div>
              
              <div className="flex-1 w-full space-y-2">
                {reviewBreakdown.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                    <span className="w-3 text-right">{row.stars}</span>
                    <Star className="w-3.5 h-3.5 fill-slate-400 stroke-slate-400" />
                    <div className="flex-1 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: row.pct }} />
                    </div>
                    <span className="w-8 text-right">{row.pct}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Reviews list */}
            <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
              {course.reviews?.map((rev: any, idx: number) => (
                <div key={idx} className={`space-y-2 ${idx > 0 ? 'pt-4' : ''}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(rev.user)}`}
                        alt={rev.user}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{rev.user}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{new Date(rev.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {Array(5).fill(null).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 stroke-amber-400' : 'fill-slate-200 dark:fill-slate-800 stroke-transparent'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 pl-11 leading-relaxed">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Desktop Sticky action card (right panel) */}
        <aside className="hidden lg:block w-80 sticky top-24 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl z-10 glass">
          <div className="relative aspect-video">
            <img src={course.thumbnail} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center cursor-pointer hover:bg-slate-950/50 transition-colors group">
              <div className="p-3 bg-white text-indigo-600 rounded-full shadow-lg group-hover:scale-105 transition-transform">
                <Play className="w-5 h-5 fill-current" />
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800 dark:text-slate-100">${course.price}</span>
              <span className="text-xs text-slate-400 font-semibold line-through">${(course.price * 1.5).toFixed(2)}</span>
            </div>

            {isEnrolled ? (
              <Link
                to={`/courses/${course.slug}/learn`}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Course</span>
              </Link>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
              >
                {enrolling ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Enroll Now</span>
                )}
              </button>
            )}

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide text-[10px]">What is included</p>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{course.duration} hours interactive lectures</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-400" />
                <span>{course.lessonsCount} syllabus lectures</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Downloadable guide resources</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-slate-400" />
                <span>Earn certificate upon passing quiz</span>
              </div>
            </div>
          </div>
        </aside>

      </div>

      {/* Mobile Fixed CTA Action bar */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center shadow-lg glass">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Course Price</span>
          <span className="text-xl font-black text-slate-800 dark:text-slate-100">${course.price}</span>
        </div>
        {isEnrolled ? (
          <Link
            to={`/courses/${course.slug}/learn`}
            className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl"
          >
            Resume Course
          </Link>
        ) : (
          <button
            onClick={handleEnroll}
            disabled={enrolling}
            className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl flex items-center justify-center min-w-[120px]"
          >
            {enrolling ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Enroll Now</span>
            )}
          </button>
        )}
      </div>

    </div>
  );
};
