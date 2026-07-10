import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { Sidebar } from '../components/Sidebar';
import { Dialog } from '../components/Dialog';
import {
  DollarSign, Users, Award, BookOpen, Trash2, Edit, Plus,
  FileText, Activity, AlertTriangle, ShieldAlert, Loader2, ArrowRight
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'students'>('overview');

  // Modal forms states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  // Form fields
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [coursePrice, setCoursePrice] = useState('49.99');
  const [courseCategory, setCourseCategory] = useState('Development');
  const [courseLevel, setCourseLevel] = useState('Beginner');
  const [courseThumb, setCourseThumb] = useState('https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800');
  const [instructorName, setInstructorName] = useState('Angela Yu');

  // Security guard
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        navigate('/login');
      } else if (user?.role !== 'admin') {
        showToast('Access denied. Administrator role required.', 'error');
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, authLoading, user, navigate, showToast]);

  // Load analytics metadata and resource lists
  const loadAdminData = async () => {
    try {
      const analyticsData = await api.get('/admin/analytics');
      setAnalytics(analyticsData);

      const studentsData = await api.get('/admin/users');
      setStudents(studentsData);

      const coursesData = await api.get('/courses');
      setCourses(coursesData);
    } catch (err: any) {
      showToast(err.message || 'Error loading administrator analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      loadAdminData();
    }
  }, [isAuthenticated, user]);

  const handleDeleteUser = async (studentId: string) => {
    const confirmDelete = window.confirm('Are you sure you want to permanently delete this user account?');
    if (!confirmDelete) return;

    try {
      const res = await api.delete(`/admin/users/${studentId}`);
      showToast(res.message || 'User deleted', 'success');
      loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete user', 'error');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this course from the catalog?');
    if (!confirmDelete) return;

    try {
      const res = await api.delete(`/admin/courses/${courseId}`);
      showToast(res.message || 'Course deleted', 'success');
      loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete course', 'error');
    }
  };

  const openAddModal = () => {
    setModalMode('add');
    setSelectedCourseId(null);
    setCourseTitle('');
    setCourseDesc('');
    setCoursePrice('49.99');
    setCourseCategory('Development');
    setCourseLevel('Beginner');
    setCourseThumb('https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800');
    setInstructorName(user?.name || 'Jane Doe Admin');
    setIsModalOpen(true);
  };

  const openEditModal = (course: any) => {
    setModalMode('edit');
    setSelectedCourseId(course._id);
    setCourseTitle(course.title);
    setCourseDesc(course.description);
    setCoursePrice(course.price.toString());
    setCourseCategory(course.category);
    setCourseLevel(course.level);
    setCourseThumb(course.thumbnail);
    setInstructorName(course.instructor.name);
    setIsModalOpen(true);
  };

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: courseTitle,
      description: courseDesc,
      price: parseFloat(coursePrice),
      category: courseCategory,
      level: courseLevel,
      thumbnail: courseThumb,
      instructor: {
        name: instructorName,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        bio: 'Senior Technical Instructor.',
        studentsCount: 12000,
        coursesCount: 4
      }
    };

    try {
      if (modalMode === 'add') {
        const res = await api.post('/admin/courses', payload);
        showToast(res.message || 'Course added successfully!', 'success');
      } else {
        const res = await api.put(`/admin/courses/${selectedCourseId}`, payload);
        showToast(res.message || 'Course updated successfully!', 'success');
      }
      setIsModalOpen(false);
      loadAdminData();
    } catch (err: any) {
      showToast(err.message || 'Error processing course record', 'error');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">Loading administrator analytics...</p>
        </div>
      </div>
    );
  }

  // Dashboard summary stats cards config
  const statCards = analytics ? [
    { label: 'Platform Revenue', value: `$${analytics.revenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Registered Students', value: analytics.usersCount, icon: Users, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Total Enrollments', value: analytics.enrollmentsCount, icon: Award, color: 'text-purple-500 bg-purple-500/10' },
    { label: 'Active Learners', value: analytics.activeLearners, icon: Activity, color: 'text-amber-500 bg-amber-500/10' },
  ] : [];

  return (
    <div className="flex bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-64px)] text-left transition-colors">
      <Sidebar />

      {/* Main panel content */}
      <main className="flex-1 p-6 md:p-8 space-y-8 overflow-x-hidden pb-24 md:pb-8">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100 !margin-0 leading-tight">Admin Console</h1>
            <p className="text-xs sm:text-sm text-slate-400">Manage catalog configurations, users profiles, and revenue milestones</p>
          </div>
          
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 border border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/60 dark:text-rose-450 select-none">
            <ShieldAlert className="w-4 h-4" />
            <span>Admin Authorization</span>
          </div>
        </div>

        {/* Console Tab Selector */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 pb-2.5 gap-4">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'courses', label: 'Manage Courses' },
            { id: 'students', label: 'Manage Students' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-sm font-bold pb-2 border-b-2 -mb-3 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. Overview Analytics */}
        {activeTab === 'overview' && analytics && (
          <div className="space-y-8">
            {/* Stats Cards grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{card.label}</p>
                        <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">{card.value}</p>
                      </div>
                      <div className={`p-2 rounded-xl ${card.color}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main grid splitter */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activity Log */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Recent Student Actions</h3>
                <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {analytics.recentActivities?.map((act: any) => (
                    <div key={act.id} className="flex justify-between items-center text-xs sm:text-sm text-slate-600 dark:text-slate-400 pt-3 first:pt-0">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{act.user}</span>
                        <span className="text-slate-500 ml-1.5">{act.action}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">{act.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Console quick tips */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 text-xs leading-relaxed text-slate-500">
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Console Summary</h4>
                <p>Use the administrative tabs to manage registered user student records, catalog courses pricing, and view analytical reports.</p>
                <div className="p-3.5 bg-amber-50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/60 dark:text-amber-450 rounded-2xl flex gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                  <p className="font-semibold leading-normal">Deleting courses or registered student records is permanent and deletes related enrollments logs.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Manage Courses */}
        {activeTab === 'courses' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Course Catalog Index</h3>
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Course</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map(course => (
                <div
                  key={course._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4 group"
                >
                  <div className="flex gap-4 items-center overflow-hidden">
                    <img src={course.thumbnail} className="w-12 h-12 rounded-xl object-cover shrink-0" alt="" />
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{course.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">${course.price.toFixed(2)} — {course.category}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEditModal(course)}
                      className="p-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course._id)}
                      className="p-2 border border-slate-200 dark:border-slate-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Manage Students */}
        {activeTab === 'students' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-100 dark:border-slate-850">
              <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Registered Student Accounts</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-850">
                  <tr>
                    <th className="px-6 py-3.5 text-left">Student</th>
                    <th className="px-6 py-3.5 text-left">Email</th>
                    <th className="px-6 py-3.5 text-center">Role</th>
                    <th className="px-6 py-3.5 text-center">Streak</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-semibold">
                  {students.map(student => (
                    <tr key={student._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img src={student.avatar} className="w-7 h-7 rounded-full object-cover border border-slate-100" alt="" />
                        <span className="font-bold text-slate-800 dark:text-slate-200">{student.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{student.email}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded text-[10px] uppercase font-black ${
                          student.role === 'admin' ? 'bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-455' : 'bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/20 dark:text-sky-400'
                        }`}>
                          {student.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-slate-700 dark:text-slate-300">{student.learningStreak || 0} days</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(student._id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* Course Addition/Modification Dialog */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Add New Course' : 'Modify Course'}
      >
        <form onSubmit={handleCourseSubmit} className="space-y-4 text-left">
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Course Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Figma UI Design"
              value={courseTitle}
              onChange={e => setCourseTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
            <textarea
              rows={3}
              required
              placeholder="Provide a comprehensive course summary..."
              value={courseDesc}
              onChange={e => setCourseDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Price ($ USD)</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="49.99"
                value={coursePrice}
                onChange={e => setCoursePrice(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
              <select
                value={courseCategory}
                onChange={e => setCourseCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
              >
                <option value="Development">Development</option>
                <option value="Design">Design</option>
                <option value="Data Science">Data Science</option>
                <option value="Business">Business</option>
                <option value="Marketing">Marketing</option>
                <option value="Photography">Photography</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Difficulty Level</label>
              <select
                value={courseLevel}
                onChange={e => setCourseLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Instructor</label>
              <input
                type="text"
                required
                value={instructorName}
                onChange={e => setInstructorName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Thumbnail Image Link</label>
            <input
              type="url"
              value={courseThumb}
              onChange={e => setCourseThumb(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:text-slate-100 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer active:scale-95 transition-all mt-4"
          >
            {modalMode === 'add' ? 'Add Course' : 'Save Changes'}
          </button>

        </form>
      </Dialog>

    </div>
  );
};
