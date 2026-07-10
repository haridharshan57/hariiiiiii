import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { Download, Share2, Award, ChevronLeft, Calendar, ShieldCheck, Loader2 } from 'lucide-react';

export const Certificate: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Security guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load certificate data
  useEffect(() => {
    if (!isAuthenticated || !id) return;

    async function loadCertificate() {
      try {
        const data = await api.get(`/quizzes/certificate/${id}`);
        setCert(data);
      } catch (err: any) {
        showToast(err.message || 'Error loading certificate', 'error');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    }
    loadCertificate();
  }, [id, isAuthenticated, navigate, showToast]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/certificate/${id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `EduMaster Certificate - ${cert.courseName}`,
          text: `Check out my Certificate of Completion for ${cert.courseName} on EduMaster!`,
          url: shareUrl
        });
      } catch (err) {
        console.error('Share failed', err);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      showToast('Certificate URL copied to clipboard!', 'success');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">Retrieving certificate record...</p>
        </div>
      </div>
    );
  }

  if (!cert) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 text-left min-h-[calc(100vh-64px)] pb-16">
      
      {/* Print Hide Back Link */}
      <div className="flex justify-between items-center print:hidden">
        <Link to="/dashboard" className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
          
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Styled Printable Certificate Container */}
      <div className="bg-white dark:bg-slate-900 border-[6px] sm:border-[12px] border-slate-100 dark:border-slate-950 rounded-3xl p-4 sm:p-12 shadow-2xl relative overflow-hidden transition-colors border-double glow min-h-[560px] flex flex-col justify-between items-center text-center space-y-8 print:border-none print:shadow-none print:bg-white print:text-slate-950 print:p-0">
        
        {/* Certificate Watermark details */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-50/20 via-transparent to-transparent pointer-events-none dark:from-slate-800/10" />

        {/* Top Seal / Badge */}
        <div className="space-y-3 z-10">
          <div className="inline-flex p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-full border border-indigo-100 dark:border-indigo-900/60 shadow">
            <Award className="w-12 h-12 text-indigo-600 dark:text-sky-400" />
          </div>
          <h2 className="text-sm font-black uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-400">Certificate of Completion</h2>
          <div className="w-20 h-0.5 bg-indigo-600 mx-auto" />
        </div>

        {/* Middle presentation text */}
        <div className="space-y-4 max-w-2xl z-10">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">This is proudly presented to</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-slate-100 font-display capitalize !margin-0 py-1">
            {cert.studentName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">
            for successfully satisfying all course syllabus requirements and passing the comprehensive evaluations for
          </p>
          <h3 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-brand-blue-600 to-purple-600 dark:from-sky-400 dark:to-purple-400 bg-clip-text text-transparent italic">
            {cert.courseName}
          </h3>
        </div>

        {/* Bottom Verification Details & Signatures */}
        <div className="w-full flex flex-col sm:flex-row gap-8 items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-8 z-10 text-left">
          
          {/* Issue Date & ID */}
          <div className="space-y-1.5 text-center sm:text-left text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-1.5 justify-center sm:justify-start">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span className="text-slate-600 dark:text-slate-300">Issued Date: {cert.issueDate}</span>
            </div>
            <div className="flex items-center gap-1.5 justify-center sm:justify-start">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              <span className="text-slate-500 dark:text-slate-400">Verification ID: {cert.certificateId}</span>
            </div>
          </div>

          {/* QR Verification Visual Represent */}
          <div className="flex items-center gap-3">
            {/* SVG QR code drawing */}
            <svg className="w-14 h-14 bg-slate-50 p-1 border border-slate-200 dark:border-slate-800 rounded-lg shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="6" height="6" fill="currentColor" />
              <rect x="16" y="2" width="6" height="6" fill="currentColor" />
              <rect x="2" y="16" width="6" height="6" fill="currentColor" />
              <path d="M12 2h2v4h-2zm4 10h2v2h-2zm-4 4h2v2h-2zm4 4h2v2h-2zm-8-8h2v2H8zm4 0h2v2h-2zm0-4h2v2h-2z" fill="currentColor" />
            </svg>
            <div>
              <p className="text-[10px] font-bold text-slate-850 dark:text-slate-350 leading-normal uppercase">Scan to Verify</p>
              <span className="text-[9px] text-slate-400 font-semibold leading-normal">Official EduMaster verification.</span>
            </div>
          </div>

        </div>

      </div>

      {/* CSS print style helper tag */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          nav, aside, footer, button, .print\\:hidden, #root > *:not(main), main > *:not(.print\\:shadow-none) {
            display: none !important;
          }
          .min-h-\\[calc\\(100vh-64px\\)\\] {
            min-height: 0 !important;
            padding: 0 !important;
          }
          .print\\:border-none {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>

    </div>
  );
};
