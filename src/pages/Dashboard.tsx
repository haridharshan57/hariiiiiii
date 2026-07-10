import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { Sidebar } from '../components/Sidebar';
import {
  BookOpen, Award, Flame, Play, BarChart2, CheckCircle, Video, Star, Clock, Trophy
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    async function loadDashboardData() {
      try {
        const dashboardStats = await api.get('/user/dashboard');
        setStats(dashboardStats.summary);
        setCharts(dashboardStats.charts);

        const enrolledCourses = await api.get('/user/courses');
        setEnrollments(enrolledCourses);
      } catch (err: any) {
        showToast(err.message || 'Error loading dashboard metrics', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [isAuthenticated, showToast]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-4 border-[#5B3DF5] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const continueCourse = enrollments[0];

  return (
    <div className="flex bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-64px)] text-left transition-colors pb-6">
      <Sidebar />

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-indigo-900 to-[#5B3DF5] px-6 pt-10 pb-16 rounded-b-[40px] relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          <div className="relative z-10">
            <h1 className="text-2xl font-black text-white mb-2">Hello, {user?.name.split(' ')[0]}!</h1>
            <p className="text-indigo-100 text-sm">Ready to crush your learning goals today?</p>
            
            <div className="mt-6 inline-flex items-center gap-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl px-4 py-2">
              <Flame className="w-5 h-5 text-amber-400" />
              <span className="text-white font-bold text-sm">{stats?.learningStreak || 0} Day Streak!</span>
            </div>
          </div>
        </div>

        <div className="px-4 -mt-8 relative z-20 space-y-6">
          
          {/* Continue Learning */}
          {continueCourse && (
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-5 shadow-lg border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Continue Learning</h3>
                <span className="text-[10px] font-bold px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-[#5B3DF5] rounded-lg">Last Active: Today</span>
              </div>
              <div className="flex gap-4">
                <img src={continueCourse.course.thumbnail} className="w-20 h-20 rounded-2xl object-cover shrink-0" alt="" />
                <div className="flex-1 flex flex-col justify-center">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1 mb-1">{continueCourse.course.title}</h4>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#5B3DF5] rounded-full" style={{ width: `${continueCourse.progress}%` }}></div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500">{continueCourse.progress}%</span>
                  </div>
                  <Link
                    to={`/courses/${continueCourse.course.slug}/learn`}
                    className="self-start inline-flex items-center gap-1.5 px-4 py-2 bg-[#5B3DF5] text-white text-xs font-bold rounded-xl shadow-md hover:bg-indigo-600 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Resume
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Progress Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <BookOpen className="w-6 h-6 text-blue-500 mb-2" />
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">{stats?.totalCourses || 0}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400">Courses Enrolled</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <CheckCircle className="w-6 h-6 text-emerald-500 mb-2" />
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">{stats?.completedCourses || 0}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400">Completed</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <Award className="w-6 h-6 text-purple-500 mb-2" />
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">{stats?.certificatesEarned || 0}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400">Certificates</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
              <Trophy className="w-6 h-6 text-amber-500 mb-2" />
              <p className="text-xl font-black text-slate-800 dark:text-slate-100">89%</p>
              <p className="text-[10px] uppercase font-bold text-slate-400">Avg Quiz Score</p>
            </div>
          </div>

          {/* Upcoming Live Classes */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">Upcoming Live Classes</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex flex-col items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <span className="text-[10px] font-bold">MON</span>
                  <span className="text-sm font-black">15</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">React Hooks Q&A</h4>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500">
                    <Clock className="w-3 h-3" /> <span>10:00 AM - 11:00 AM</span>
                  </div>
                </div>
                <button className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-[#5B3DF5] rounded-xl">
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Activity Graph */}
          {charts && charts.weeklyProgress && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">Weekly Activity</h3>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.weeklyProgress}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(91, 61, 245, 0.05)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="hours" fill="#5B3DF5" radius={[4, 4, 4, 4]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Recommended Courses (Mocked for visual) */}
          <div>
            <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Recommended For You</h3>
              <Link to="/catalog" className="text-xs font-bold text-[#5B3DF5]">View All</Link>
            </div>
            <div className="flex overflow-x-auto gap-4 pb-4 hide-scrollbar -mx-4 px-4">
              {[1, 2].map((i) => (
                <div key={i} className="w-60 shrink-0 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
                  <img src={`https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&q=80`} className="w-full h-32 object-cover" alt="" />
                  <div className="p-4">
                    <div className="flex items-center gap-1 text-amber-500 mb-1">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-[10px] font-bold">4.8</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-2 mb-2">Advanced TypeScript Mastery</h4>
                    <span className="text-xs font-bold text-[#5B3DF5]">$49.99</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
