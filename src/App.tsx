import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './components/Toast';

// Component Imports
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { AIChatbot } from './components/AIChatbot';
import { MobileDrawer } from './components/MobileDrawer';

// Page Imports
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Catalog } from './pages/Catalog';
import { CourseDetails } from './pages/CourseDetails';
import { VideoLearning } from './pages/VideoLearning';
import { Quiz } from './pages/Quiz';
import { Certificate } from './pages/Certificate';
import { Profile } from './pages/Profile';
import { AdminPanel } from './pages/AdminPanel';

import { WifiOff, FileQuestion } from 'lucide-react';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return null; // wait for check to complete
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return <>{children}</>;
};

// 404 Route Component
const NotFound: React.FC = () => (
  <div className="min-h-[calc(100vh-128px)] md:min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
    <div className="text-center space-y-4 max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-md">
      <div className="inline-flex p-4 bg-amber-500/10 text-amber-500 rounded-full">
        <FileQuestion className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-black text-slate-800 dark:text-slate-100">Page Not Found</h2>
      <p className="text-xs text-slate-400 leading-relaxed">The page link you followed doesn't exist or has been shifted permanently.</p>
      <Link to="/" className="inline-flex px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-colors">
        Go to Homepage
      </Link>
    </div>
  </div>
);

// Offline indicator banner
const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-rose-600 text-white text-xs font-bold py-2 px-4 flex items-center justify-center gap-2 select-none print:hidden">
      <WifiOff className="w-4 h-4 shrink-0 animate-pulse" />
      <span>You are currently offline. EduMaster is running in cached offline mode.</span>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 dark:text-slate-100 transition-colors">
        {/* Banner if offline */}
        <OfflineBanner />
        
        {/* Navigation */}
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
        
        {/* Top Level Mobile Drawer */}
        <MobileDrawer isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

        {/* Dynamic page view routing */}
        <div className="flex-1 w-full max-w-7xl mx-auto pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/courses/:idOrSlug" element={<CourseDetails />} />
            
            {/* Student Protected routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/courses/:slug/learn" element={<ProtectedRoute><VideoLearning /></ProtectedRoute>} />
            <Route path="/courses/:courseId/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
            <Route path="/certificate/:id" element={<ProtectedRoute><Certificate /></ProtectedRoute>} />
            
            {/* Admin Console route */}
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />
            
            {/* Wildcard 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        {/* Chat partner */}
        <AIChatbot />

        {/* Mobile touch nav */}
        <BottomNav />
      </div>
    </Router>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
