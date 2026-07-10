import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { 
  User, Mail, Phone, Calendar, BookOpen, GraduationCap, 
  Settings, Lock, Bell, Shield, Globe, Moon, LogOut, ChevronRight, Edit3, Award, TrendingUp
} from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const ActionButton = ({ icon: Icon, label, onClick, extraClass = "" }: any) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${extraClass} min-h-[56px]`}
    >
      <div className="flex items-center gap-4">
        <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400" />
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-left transition-colors pb-6">
      {/* Header Profile Section */}
      <div className="bg-indigo-600 dark:bg-slate-900 pt-16 pb-20 px-6 rounded-b-[40px] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="relative z-10 flex flex-col items-center text-center space-y-3">
          <div className="relative group">
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user.name)}`}
              alt={user.name}
              className="w-24 h-24 rounded-full border-4 border-white dark:border-slate-800 shadow-xl object-cover bg-indigo-50"
            />
            <button className="absolute bottom-0 right-0 p-2 bg-[#5B3DF5] rounded-full text-white shadow-lg border-2 border-white dark:border-slate-800 hover:scale-105 transition-transform min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{user.name}</h1>
            <p className="text-indigo-200 text-sm font-medium">{user.email}</p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
              {user.role === 'admin' ? 'Admin' : 'Premium Member'}
            </span>
            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-100 backdrop-blur-md border border-amber-500/30 uppercase tracking-wider flex items-center gap-1">
              🔥 12 Days
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 -mt-10 relative z-20 space-y-6">
        
        {/* Quick Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-4 shadow-lg border border-white/50 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-1">
            <Award className="w-6 h-6 text-[#5B3DF5] mb-1" />
            <span className="text-xl font-black text-slate-800 dark:text-white">5</span>
            <span className="text-[10px] uppercase font-bold text-slate-500">Certificates</span>
          </div>
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-4 shadow-lg border border-white/50 dark:border-slate-800 flex flex-col items-center justify-center text-center gap-1">
            <TrendingUp className="w-6 h-6 text-[#5B3DF5] mb-1" />
            <span className="text-xl font-black text-slate-800 dark:text-white">Level 8</span>
            <span className="text-[10px] uppercase font-bold text-slate-500">2,450 XP</span>
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-wider">Personal Information</h3>
          </div>
          <div className="px-5 py-3 space-y-4">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-slate-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Phone</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{user.phone || '+1 (555) 000-0000'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <GraduationCap className="w-4 h-4 text-slate-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">College/University</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">University of Technology</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Date of Birth</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">12 August, 1998</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Menu */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
          <ActionButton icon={User} label="Edit Profile" onClick={() => {}} />
          <ActionButton icon={Lock} label="Change Password" onClick={() => {}} />
          <ActionButton icon={Bell} label="Notification Settings" onClick={() => {}} />
          <ActionButton icon={Shield} label="Privacy & Security" onClick={() => {}} />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/50 min-h-[56px]">
            <div className="flex items-center gap-4">
              <Globe className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Language</span>
            </div>
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-xl px-2 py-1 outline-none min-h-[44px]"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
            </select>
          </div>
          <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/50 min-h-[56px]">
            <div className="flex items-center gap-4">
              <Moon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Dark Mode</span>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 rounded-3xl border border-rose-100 dark:border-rose-900/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors font-bold min-h-[56px]"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>

      </div>
    </div>
  );
};
