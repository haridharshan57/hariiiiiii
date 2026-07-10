import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { CourseCard } from '../components/CourseCard';
import { useLanguage } from '../context/LanguageContext';
import { Search, Sparkles, BookOpen, Users, Star, ArrowRight, ShieldCheck, Mail, GraduationCap } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState('');
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  useEffect(() => {
    async function loadCourses() {
      try {
        const data = await api.get('/courses');
        setCourses(data.slice(0, 3)); // show top 3 courses
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchVal)}`);
    }
  };

  const categories = [
    { name: 'Development', count: '120+ Courses', color: 'from-blue-500/10 to-indigo-500/10 text-blue-600 dark:text-sky-400' },
    { name: 'Design', count: '85+ Courses', color: 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400' },
    { name: 'Data Science', count: '64+ Courses', color: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400' },
    { name: 'Business', count: '45+ Courses', color: 'from-amber-500/10 to-orange-500/10 text-amber-600 dark:text-amber-400' },
    { name: 'Marketing', count: '38+ Courses', color: 'from-rose-500/10 to-red-500/10 text-rose-600 dark:text-rose-400' },
    { name: 'Photography', count: '29+ Courses', color: 'from-sky-500/10 to-cyan-500/10 text-sky-600 dark:text-sky-400' },
  ];

  const instructors = [
    { name: 'Angela Yu', role: 'Full-Stack Developer', students: '450k+ Students', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150' },
    { name: 'Sarah Connor', role: 'Senior UX Designer', students: '95k+ Students', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150' },
    { name: 'Andrew Ng', role: 'Stanford AI Professor', students: '2.1M Students', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
  ];

  const faqs = [
    { q: 'How long do I have access to enrolled courses?', a: 'Once enrolled, you gain lifetime access to all course syllabus materials, including videos, notebook guides, download resources, and any future updates.' },
    { q: 'Can I take the final quizzes multiple times?', a: 'Yes! If you do not pass the quiz on your first try (scoring less than 70%), you can review the modules and retake the quiz as many times as needed to unlock your certificate.' },
    { q: 'How do I download my Certificate of Completion?', a: 'Once you mark all lessons in the course syllabus as completed and score 70% or higher on the quiz, you can generate and download a professional PDF certificate from the certificate page.' }
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-16 md:pt-24 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 overflow-hidden">
        {/* Left Col */}
        <div className="flex-1 text-left space-y-6 z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100/50 dark:border-indigo-900/50">
            <Sparkles className="w-3.5 h-3.5 fill-current animate-pulse" />
            <span>Smart Online Learning Platform</span>
          </div>
          
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-[1.1] !margin-0">
            Master Skills with <span className="bg-gradient-to-r from-brand-blue-600 via-indigo-600 to-purple-600 dark:from-sky-400 dark:to-purple-400 bg-clip-text text-transparent">EduMaster</span> Experts
          </h1>
          
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
            Join over 5 million students worldwide. Learn from industry-leading instructors in development, UI/UX design, Python artificial intelligence, and digital business modules.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="w-full max-w-md">
            <div className="flex flex-col sm:flex-row gap-2 bg-transparent sm:bg-white dark:sm:bg-slate-900 p-0 sm:p-1.5 rounded-2xl border-none sm:border border-slate-200 dark:border-slate-800 shadow-none sm:shadow-xl sm:glow">
              <div className="flex-1 flex items-center pl-3 py-3 sm:py-0 bg-white dark:bg-slate-900 rounded-xl sm:rounded-none border border-slate-200 dark:border-slate-800 sm:border-none shadow-sm sm:shadow-none">
                <Search className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Find your favorite topic..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full text-sm bg-transparent border-none outline-none dark:text-slate-100 focus:ring-0"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md transition-all active:scale-[0.98] shrink-0"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Right Col (Illustration/Visual Graphics) */}
        <div className="flex-1 relative w-full flex items-center justify-center">
          <div className="absolute w-[320px] sm:w-[480px] h-[320px] sm:h-[480px] bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-full blur-[80px]" />
          
          {/* Glassmorphic dashboard teaser mock */}
          <div className="relative border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden glass shadow-2xl w-full max-w-[480px] aspect-video sm:aspect-square flex flex-col p-6 gap-6">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">Featured Course Overview</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">Active</span>
            </div>
            
            <div className="flex gap-4 items-center">
              <img src="https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=300" className="w-20 h-20 rounded-2xl object-cover shadow-md" alt="" />
              <div>
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Full-Stack React Bootcamp</h4>
                <p className="text-xs text-slate-400 mt-1">Syllabus Progress: 82% Completed</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>Quiz Performance Score</span>
                <span>92 / 100</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full" style={{ width: '92%' }} />
              </div>
            </div>

            <div className="flex justify-between gap-4 mt-auto">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl flex-1 text-center">
                <p className="text-base font-black text-slate-800 dark:text-slate-100">12 Days</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Study Streak</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl flex-1 text-center">
                <p className="text-base font-black text-slate-800 dark:text-slate-100">3 Earned</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Certificates</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="bg-slate-50 dark:bg-slate-900/40 py-12 border-y border-slate-100 dark:border-slate-800/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Enrolled Students', value: '5M+', icon: Users },
            { label: 'Online Courses', value: '450+', icon: BookOpen },
            { label: '5-Star Reviews', value: '180K+', icon: Star },
            { label: 'Certified Success Rate', value: '98%', icon: ShieldCheck },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="text-center space-y-2">
                <div className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-indigo-600 dark:text-sky-400 mb-1">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100">{stat.value}</h3>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100">{t('popularCategories')}</h2>
          <p className="text-xs sm:text-sm text-slate-400">Explore core subject pathways loaded with interactive assessments and curriculum maps.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat, idx) => (
            <Link
              key={idx}
              to={`/catalog?category=${cat.name}`}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 hover:shadow-lg dark:hover:shadow-indigo-950/10 hover:scale-[1.01] transition-all flex items-center justify-between group"
            >
              <div className="space-y-1 text-left">
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{cat.name}</h4>
                <p className="text-xs text-slate-400">{cat.count}</p>
              </div>
              <div className={`p-2.5 bg-gradient-to-tr ${cat.color} rounded-xl group-hover:translate-x-0.5 transition-transform`}>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="text-left space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100">{t('trendingCourses')}</h2>
            <p className="text-xs sm:text-sm text-slate-400">Our students are loving these highly rated, industry-standard professional courses.</p>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 hover:underline flex items-center gap-1.5"
          >
            <span>Browse Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array(3).fill(null).map((_, idx) => (
              <div key={idx} className="bg-slate-100 dark:bg-slate-800 animate-pulse rounded-2xl h-80" />
            ))
          ) : (
            courses.map(course => (
              <CourseCard key={course._id} course={course} />
            ))
          )}
        </div>
      </section>

      {/* Featured Instructors */}
      <section className="bg-slate-50 dark:bg-slate-900/40 py-16 border-y border-slate-100 dark:border-slate-800/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100">{t('popularInstructors')}</h2>
            <p className="text-xs sm:text-sm text-slate-400">Learn from seasoned field experts with real-world industry background experience.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {instructors.map((inst, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm text-center space-y-4 hover:shadow-md hover:scale-[1.01] transition-all"
              >
                <img
                  src={inst.avatar}
                  alt={inst.name}
                  className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-indigo-500 shadow"
                />
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">{inst.name}</h4>
                  <p className="text-xs text-indigo-600 dark:text-sky-400 font-semibold">{inst.role}</p>
                </div>
                <p className="text-xs text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 font-semibold">{inst.students}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-slate-100 text-center">Frequently Asked Questions</h2>
        
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 transition-colors"
            >
              <button
                onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                className="w-full flex justify-between items-center p-5 text-left text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <span>{faq.q}</span>
                <span className="text-slate-400 shrink-0 ml-4">{faqOpen === idx ? '−' : '+'}</span>
              </button>
              
              <div
                className={`transition-all duration-300 overflow-hidden ${
                  faqOpen === idx ? 'max-h-40 border-t border-slate-100 dark:border-slate-800/80' : 'max-h-0'
                }`}
              >
                <div className="p-5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50/50 dark:bg-slate-900/50">
                  {faq.a}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-tr from-brand-blue-600 to-purple-600 rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl glow space-y-6 relative overflow-hidden animate-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
          
          <Mail className="w-8 h-8 mx-auto stroke-[1.5] text-amber-300" />
          
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-xl sm:text-2xl font-black">Subscribe to our newsletter</h3>
            <p className="text-xs text-white/80 leading-relaxed">Get weekly notifications about newly launched developer courses, industry design insights, and tutorial guides.</p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed!'); }} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3 sm:gap-2 w-full">
            <input
              type="email"
              required
              placeholder="Enter your email address..."
              className="w-full sm:flex-1 px-4 py-3 bg-white/10 placeholder-white/50 border border-white/20 rounded-xl outline-none focus:bg-white/20 text-sm focus:border-white transition-all text-white"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-3 bg-white hover:bg-slate-100 text-indigo-600 font-bold text-sm rounded-xl transition-all shadow active:scale-[0.98] shrink-0"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800/80 pt-10 text-center sm:text-left transition-colors">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4 flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-600 rounded-lg">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-slate-800 dark:text-slate-100">EduMaster</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">We provide premium educational tools to help developers and designers grow their career milestones.</p>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Resources</h5>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><Link to="/catalog" className="hover:underline">Course Catalog</Link></li>
              <li><a href="#help" className="hover:underline">Documentation</a></li>
              <li><a href="#help" className="hover:underline">Support Desk</a></li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Company</h5>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><a href="#about" className="hover:underline">About Us</a></li>
              <li><a href="#about" className="hover:underline">Careers</a></li>
              <li><a href="#about" className="hover:underline">Terms & Conditions</a></li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Contact</h5>
            <p className="text-xs text-slate-500 dark:text-slate-400">support@edumaster.com</p>
            <p className="text-xs text-slate-400 mt-2">© 2026 EduMaster Inc. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  );
};
