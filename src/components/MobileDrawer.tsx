import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ThemeToggle } from './ThemeToggle';
import { 
  X, Home, BookOpen, Clock, CheckCircle, Heart, Eye,
  Code, Cpu, Database, Shield, Cloud, Layout, Briefcase, TrendingUp,
  Calendar, Edit3, CheckSquare, Award, BarChart2, Target,
  Download, MessageSquare, Video, Bell, CreditCard, Gift, Settings, HelpCircle, Phone, Moon, Globe, LogOut
} from 'lucide-react';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  // Disable body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/');
  };

  const NavItem = ({ icon: Icon, label, to = "#", onClick = () => {} }: any) => (
    <Link
      to={to}
      onClick={() => { onClick(); onClose(); }}
      className="flex items-center gap-4 px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all group"
    >
      <Icon className="w-5 h-5 text-slate-500 group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-indigo-400" />
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
        {label}
      </span>
    </Link>
  );

  return (
    <>
      {/* Overlay */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9998,
          visibility: isOpen ? 'visible' : 'hidden',
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 0.3s ease, visibility 0.3s ease'
        }}
      />

      {/* Drawer */}
      <div 
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: '80vw',
          maxWidth: '340px',
          overflowY: 'auto',
          overflowX: 'hidden',
          zIndex: 9999,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease'
        }}
        className="bg-white dark:bg-slate-900 shadow-2xl rounded-r-3xl flex flex-col hide-scrollbar"
      >
        {/* Header / Profile Area */}
        <div className="relative p-6 pb-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-b from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors z-10"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
          
          {isAuthenticated && user ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`}
                    alt={user.name}
                    className="w-16 h-16 rounded-full border-4 border-white dark:border-slate-800 shadow-md object-cover"
                  />
                  <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">{user.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{user.email}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#5B3DF5]/10 text-[#5B3DF5] border border-[#5B3DF5]/20">
                      {user.role === 'admin' ? 'Admin' : 'Premium'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex items-center gap-1 border border-orange-200 dark:border-orange-800/50">
                      🔥 12 Days
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 mt-2 border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Current Level</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Level 8</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-400">XP Points</p>
                  <p className="text-sm font-bold text-[#5B3DF5]">2,450 XP</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-4 pb-2">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-2 bg-gradient-to-tr from-brand-blue-600 to-[#5B3DF5] rounded-xl shadow-md">
                    <BookOpen className="w-8 h-8 text-white" />
                 </div>
                 <span className="text-2xl font-bold bg-gradient-to-r from-brand-blue-600 via-indigo-600 to-[#5B3DF5] dark:from-sky-400 dark:to-purple-400 bg-clip-text text-transparent">
                    EduMaster
                 </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Join millions of learners worldwide.</p>
              <div className="flex flex-col gap-3">
                <Link to="/login" onClick={onClose} className="w-full py-2.5 text-center text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  {t('login')}
                </Link>
                <Link to="/signup" onClick={onClose} className="w-full py-2.5 text-center text-sm font-semibold rounded-xl bg-[#5B3DF5] text-white hover:bg-[#4a31d1] transition-colors shadow-lg shadow-[#5B3DF5]/20">
                  {t('signup')}
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 p-4 space-y-6 overflow-y-auto">
          
          {/* Quick Learning Card */}
          {isAuthenticated && (
            <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl p-4 border border-slate-200/50 dark:border-slate-700/50 shadow-sm relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#5B3DF5]/5 to-transparent"></div>
              <div className="relative z-10">
                <p className="text-xs font-semibold text-[#5B3DF5] mb-1">Continue Learning</p>
                <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3 line-clamp-1">Full Stack React Bootcamp</h4>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-[#5B3DF5] rounded-full" style={{ width: '82%' }}></div>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">82%</span>
                </div>
                <button className="w-full py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:scale-[1.02] transition-transform">
                  Resume Learning
                </button>
              </div>
            </div>
          )}

          {/* Daily Progress & Stats Grid */}
          {isAuthenticated && (
            <div className="space-y-4">
              {/* Daily Progress */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Today's Goal</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">2 hours</p>
                  <div className="mt-2">
                    <p className="text-[10px] text-slate-400">Completed</p>
                    <p className="text-xs font-bold text-[#5B3DF5]">1.5 hours</p>
                  </div>
                </div>
                <div className="relative w-16 h-16">
                  <svg viewBox="0 0 36 36" className="w-16 h-16 transform -rotate-90">
                    <path className="text-slate-100 dark:text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="100, 100" />
                    <path className="text-[#5B3DF5]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="75, 100" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">75%</span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50 text-center">
                  <p className="text-lg font-bold text-[#5B3DF5]">12</p>
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Courses Enrolled</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50 text-center">
                  <p className="text-lg font-bold text-[#5B3DF5]">5</p>
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Certificates</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50 text-center">
                  <p className="text-lg font-bold text-[#5B3DF5]">89%</p>
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Quiz Average</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50 text-center">
                  <p className="text-lg font-bold text-[#5B3DF5]">#124</p>
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Current Rank</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <div className="space-y-6">
            
            {/* Main */}
            <div>
              <h4 className="px-4 text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Main</h4>
              <div className="flex flex-col">
                <NavItem icon={Home} label="Home" to="/" />
                <NavItem icon={BookOpen} label="My Courses" to="/dashboard" />
              </div>
            </div>

            {/* Browse Courses */}
            <div>
              <h4 className="px-4 text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Browse Courses</h4>
              <div className="flex flex-col">
                <NavItem icon={Code} label="Programming" to="/catalog?category=programming" />
                <NavItem icon={Cpu} label="Artificial Intelligence" to="/catalog?category=ai" />
                <NavItem icon={Database} label="Data Science" to="/catalog?category=data" />
                <NavItem icon={Shield} label="Cyber Security" to="/catalog?category=security" />
                <NavItem icon={Cloud} label="Cloud Computing" to="/catalog?category=cloud" />
                <NavItem icon={Layout} label="UI/UX" to="/catalog?category=design" />
                <NavItem icon={Briefcase} label="Business" to="/catalog?category=business" />
                <NavItem icon={TrendingUp} label="Marketing" to="/catalog?category=marketing" />
              </div>
            </div>

            {/* Learning Tools */}
            {isAuthenticated && (
              <div>
                <h4 className="px-4 text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Learning</h4>
                <div className="flex flex-col">
                  <NavItem icon={Calendar} label="Learning Schedule" />
                  <NavItem icon={Edit3} label="Assignments" />
                  <NavItem icon={CheckSquare} label="Practice Quizzes" />
                  <NavItem icon={Award} label="Certificates" />
                  <NavItem icon={BarChart2} label="Progress Analytics" />
                  <NavItem icon={Target} label="Learning Goals" />
                </div>
              </div>
            )}

            {/* Personal */}
            {isAuthenticated && (
              <div>
                <h4 className="px-4 text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Personal</h4>
                <div className="flex flex-col">
                  <NavItem icon={Heart} label="Saved Courses" />
                  <NavItem icon={Download} label="Downloads (Offline Videos)" />
                  <NavItem icon={MessageSquare} label="Community Discussions" />
                  <NavItem icon={Video} label="Live Classes" />
                  <NavItem icon={Bell} label="Notifications" />
                  <NavItem icon={CreditCard} label="Subscription & Payments" />
                </div>
              </div>
            )}

            {/* More */}
            <div>
              <h4 className="px-4 text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">More</h4>
              <div className="flex flex-col">
                <NavItem icon={Gift} label="Refer & Earn" />
                <NavItem icon={Settings} label="Settings" />
                <NavItem icon={HelpCircle} label="Help Center" />
                <NavItem icon={Phone} label="Contact Support" />
              </div>
            </div>

          </div>

          {/* Toggles */}
          <div className="px-4 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-slate-500" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark Mode</span>
            </div>
            <ThemeToggle />
          </div>

          <div className="px-4 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
            <div className="flex items-center gap-3 mb-2">
              <Globe className="w-5 h-5 text-slate-500" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Language</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['en', 'es', 'fr'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang as any)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all uppercase ${
                    language === lang
                      ? 'bg-[#5B3DF5] text-white border-[#5B3DF5]'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Premium Banner */}
          <div className="mt-8 mb-4 mx-4 p-5 bg-gradient-to-br from-indigo-900 to-[#5B3DF5] rounded-3xl relative overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
            <div className="relative z-10">
              <h4 className="text-lg font-bold text-white mb-2">Upgrade to EduMaster Premium</h4>
              <ul className="text-indigo-100 text-xs space-y-1.5 mb-4">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Unlimited Courses
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" /> AI Tutor
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Offline Videos
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Priority Support
                </li>
              </ul>
              <button className="w-full py-2.5 bg-white text-[#5B3DF5] rounded-xl text-sm font-bold shadow-lg hover:scale-[1.02] transition-transform">
                Upgrade Now
              </button>
            </div>
          </div>

          {/* Logout */}
          {isAuthenticated && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 mx-4">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-xl text-rose-600 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 dark:hover:bg-rose-950/40 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-bold">Logout</span>
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="pt-8 pb-8 flex flex-col items-center justify-center text-center mx-4">
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mb-3">Version 1.0</p>
            <div className="flex gap-4 text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
              <a href="#" className="hover:text-[#5B3DF5] transition-colors">Privacy Policy</a>
              <span>•</span>
              <a href="#" className="hover:text-[#5B3DF5] transition-colors">Terms & Conditions</a>
              <span>•</span>
              <a href="#" className="hover:text-[#5B3DF5] transition-colors">About EduMaster</a>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
