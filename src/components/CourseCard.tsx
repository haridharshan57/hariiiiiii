import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, BookOpen, User, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CourseCardProps {
  course: {
    _id: string;
    title: string;
    description: string;
    slug: string;
    thumbnail: string;
    instructor: {
      name: string;
      avatar?: string;
    };
    rating: number;
    reviewsCount: number;
    duration: number;
    lessonsCount: number;
    price: number;
    category: string;
    level: string;
  };
  viewMode?: 'grid' | 'list';
  progress?: number;
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, viewMode = 'grid', progress }) => {
  const { t } = useLanguage();
  const isEnrolled = progress !== undefined;

  if (viewMode === 'list') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row group">
        
        {/* Image */}
        <div className="relative w-full sm:w-60 shrink-0 aspect-video sm:aspect-auto">
          <img
            src={course.thumbnail}
            alt={course.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800">
            {course.category}
          </div>
        </div>

        {/* Info */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-sky-400">
                {course.level}
              </span>
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{course.rating}</span>
                <span className="text-xs text-slate-400">({course.reviewsCount})</span>
              </div>
            </div>
            
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
              {course.title}
            </h3>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {course.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-auto w-full">
            {/* Instructor and Stats */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <img
                  src={course.instructor.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(course.instructor.name)}`}
                  alt={course.instructor.name}
                  loading="lazy"
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-semibold text-slate-700 dark:text-slate-300">{course.instructor.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{course.duration} hrs</span>
              </div>
            </div>

            {/* Price or Progress and Button Wrapper */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
                {isEnrolled ? (
                  <div className="w-32">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-1">
                      <span>{progress}%</span>
                      <span>Complete</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                ) : (
                  <span className="text-lg font-black text-slate-800 dark:text-slate-100">
                    {course.price === 0 ? 'Free' : `$${course.price.toFixed(2)}`}
                  </span>
                )}

                <Link
                  to={`/courses/${course.slug}`}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-1 hover:translate-x-0.5 w-full sm:w-auto text-center"
                >
                  <span>{isEnrolled ? 'Resume' : t('enrollNow')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // Default Grid Mode
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col h-full group">
      
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={course.thumbnail}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800">
          {course.category}
        </div>
      </div>

      {/* Info Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-sky-400">
              {course.level}
            </span>
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{course.rating}</span>
              <span className="text-xs text-slate-400">({course.reviewsCount})</span>
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 min-h-[40px]">
            {course.title}
          </h3>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <img
              src={course.instructor.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(course.instructor.name)}`}
              alt={course.instructor.name}
              loading="lazy"
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">{course.instructor.name}</span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-auto w-full">
          {isEnrolled ? (
            <div className="flex-1 pr-2">
              <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mb-1">
                <span>{progress}% Completed</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          ) : (
            <span className="text-base font-black text-slate-800 dark:text-slate-100">
              {course.price === 0 ? 'Free' : `$${course.price.toFixed(2)}`}
            </span>
          )}

          <Link
            to={`/courses/${course.slug}`}
            className="px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-sm flex items-center justify-center gap-0.5 hover:translate-x-0.5 w-full sm:w-auto text-center"
          >
            <span>{isEnrolled ? 'Resume' : 'View'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>
    </div>
  );
};
