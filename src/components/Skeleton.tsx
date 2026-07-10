import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'rectangular' }) => {
  let rounded = 'rounded-md';
  if (variant === 'circular') rounded = 'rounded-full';
  if (variant === 'text') rounded = 'rounded h-4 w-3/4';

  return (
    <div
      className={`animate-pulse bg-slate-200 dark:bg-slate-800 ${rounded} ${className}`}
      style={{
        backgroundImage: 'linear-gradient(90deg, var(--color-slate-200) 25%, var(--color-slate-300) 50%, var(--color-slate-200) 75%)',
        backgroundSize: '200% 100%'
      }}
    />
  );
};

export const CourseCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      <Skeleton className="w-full aspect-video" />
      <div className="p-5 flex flex-col gap-3">
        <Skeleton className="w-20 h-5 rounded-full" />
        <Skeleton className="w-full h-6" />
        <Skeleton className="w-2/3 h-4" />
        <div className="flex justify-between items-center mt-2">
          <Skeleton className="w-16 h-5" />
          <Skeleton className="w-12 h-6" />
        </div>
      </div>
    </div>
  );
};
