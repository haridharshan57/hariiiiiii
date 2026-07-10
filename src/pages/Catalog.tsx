import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { CourseCard } from '../components/CourseCard';
import { CourseCardSkeleton } from '../components/Skeleton';
import { Search, Grid, List, SlidersHorizontal, ArrowUpDown, X, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Catalog: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filters State
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [rating, setRating] = useState('');
  const [sort, setSort] = useState('popularity');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync state with URL params on load/change
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get('search') || '');
    setCategory(params.get('category') || '');
    setLevel(params.get('level') || '');
    setRating(params.get('rating') || '');
    setSort(params.get('sort') || 'popularity');
  }, [location.search]);

  // Load courses from backend based on state
  useEffect(() => {
    async function loadFilteredCourses() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.set('search', search);
        if (category) queryParams.set('category', category);
        if (level) queryParams.set('level', level);
        if (rating) queryParams.set('rating', rating);
        if (sort) queryParams.set('sort', sort);

        const data = await api.get(`/courses?${queryParams.toString()}`);
        setCourses(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadFilteredCourses();
  }, [search, category, level, rating, sort]);

  const updateURL = (newFilters: Record<string, string>) => {
    const params = new URLSearchParams(location.search);
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val) params.set(key, val);
      else params.delete(key);
    });
    navigate(`/catalog?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateURL({ search });
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setLevel('');
    setRating('');
    setSort('popularity');
    navigate('/catalog');
    setShowMobileFilters(false);
  };

  const categoriesList = ['Development', 'Design', 'Data Science', 'Business', 'Marketing', 'Photography'];
  const levelsList = ['Beginner', 'Intermediate', 'Advanced'];
  const ratingsList = ['4.5', '4.0', '3.5'];

  const FiltersContent = () => (
    <div className="space-y-6 text-left">
      {/* Category */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Categories</h4>
        <div className="flex flex-col gap-1">
          {categoriesList.map(cat => (
            <button
              key={cat}
              onClick={() => updateURL({ category: category === cat ? '' : cat })}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all font-semibold ${
                category === cat
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-sky-400 border border-indigo-100/50 dark:border-indigo-900/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty Level */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Difficulty Level</h4>
        <div className="flex flex-col gap-1">
          {levelsList.map(lvl => (
            <button
              key={lvl}
              onClick={() => updateURL({ level: level === lvl ? '' : lvl })}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all font-semibold ${
                level === lvl
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-sky-400 border border-indigo-100/50 dark:border-indigo-900/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Rating</h4>
        <div className="flex flex-col gap-1">
          {ratingsList.map(rat => (
            <button
              key={rat}
              onClick={() => updateURL({ rating: rating === rat ? '' : rat })}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all font-semibold ${
                rating === rat
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-sky-400 border border-indigo-100/50 dark:border-indigo-900/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {rat}★ & Up
            </button>
          ))}
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={resetFilters}
        className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header bar / Search */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Search course title, tags, skill..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 outline-none transition-all dark:text-slate-100"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
          </div>
        </form>

        {/* View mode and Mobile filter trigger */}
        <div className="flex items-center justify-between sm:justify-end gap-3 text-sm">
          {/* Sorting */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <select
              value={sort}
              onChange={e => updateURL({ sort: e.target.value })}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <button
            onClick={() => setShowMobileFilters(true)}
            className="md:hidden p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* Toggle modes */}
          <div className="hidden sm:flex border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-all ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-950 text-slate-400'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-950 text-slate-400'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Main split grid */}
      <div className="flex gap-8 items-start">
        
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm sticky top-24 shrink-0 max-h-[calc(100vh-120px)] overflow-y-auto">
          <FiltersContent />
        </aside>

        {/* Listings panel */}
        <div className="flex-1 space-y-6">
          
          {loading ? (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {Array(6).fill(null).map((_, idx) => (
                <CourseCardSkeleton key={idx} />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center space-y-4">
              <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">No Courses Found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">We couldn't find any courses matching your active filter criteria. Try clearing search fields.</p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-all"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {courses.map(course => (
                <CourseCard key={course._id} course={course} viewMode={viewMode} />
              ))}
            </div>
          )}

        </div>

      </div>

      {/* Mobile Drawer filter sheet */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 flex justify-end md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="relative w-80 bg-white dark:bg-slate-900 h-full p-6 shadow-2xl overflow-y-auto flex flex-col gap-6"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Search Filters</h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <FiltersContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
