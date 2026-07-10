import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import {
  Play, CheckCircle, ChevronLeft, ChevronRight, Download, BookOpen,
  FileText, Plus, Trash2, Sliders, Menu, X, ArrowLeft, Loader2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const VideoLearning: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [course, setCourse] = useState<any>(null);
  const [enrollment, setEnrollment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Active playing lesson state
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'notes' | 'resources' | 'description'>('description');
  
  // Custom video playback states
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [autoplay, setAutoplay] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Notes state
  const [noteInput, setNoteInput] = useState('');
  const [notes, setNotes] = useState<any[]>([]);

  // Mobile drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Security guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load course syllabus and enrollment status
  useEffect(() => {
    if (!isAuthenticated || !slug) return;

    async function loadLearningState() {
      try {
        const data = await api.get(`/courses/${slug}`);
        setCourse(data);

        const status = await api.get(`/courses/${data._id}/enrollment-status`);
        if (!status.isEnrolled) {
          showToast('You must be enrolled to access this learning view', 'warning');
          navigate(`/courses/${data.slug}`);
          return;
        }

        setEnrollment(status.enrollment);

        // Auto select first lesson
        if (data.syllabus?.length > 0 && data.syllabus[0].lessons?.length > 0) {
          const firstLesson = data.syllabus[0].lessons[0];
          setActiveLesson(firstLesson);
        }
      } catch (err: any) {
        showToast(err.message || 'Error loading course syllabus', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadLearningState();
  }, [slug, isAuthenticated, navigate, showToast]);

  // Load notes from localStorage whenever lesson changes
  useEffect(() => {
    if (!course || !activeLesson) return;
    const key = `edumaster_notes_${course._id}_${activeLesson.id}`;
    const savedNotes = localStorage.getItem(key);
    setNotes(savedNotes ? JSON.parse(savedNotes) : []);
  }, [course, activeLesson]);

  const handleSpeedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const rate = parseFloat(e.target.value);
    setPlaybackSpeed(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleLessonEnd = () => {
    if (autoplay) {
      handleNext();
    }
  };

  // Toggle lesson complete state
  const toggleComplete = async (lessonId: string) => {
    if (!enrollment || !course) return;
    const isCompleted = enrollment.completedLessons?.includes(lessonId);

    try {
      const data = await api.post(`/user/progress/${course._id}/lesson/${lessonId}`, {
        completed: !isCompleted
      });
      setEnrollment(data.enrollment);
      showToast(isCompleted ? 'Lesson marked incomplete' : 'Lesson completed!', 'success');
    } catch (err: any) {
      showToast('Error syncing progress', 'error');
    }
  };

  // Notes actions
  const addNote = () => {
    if (!noteInput.trim() || !course || !activeLesson) return;
    const newNote = {
      id: Math.random().toString(),
      text: noteInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    
    const key = `edumaster_notes_${course._id}_${activeLesson.id}`;
    localStorage.setItem(key, JSON.stringify(updatedNotes));
    setNoteInput('');
    showToast('Note added successfully!', 'success');
  };

  const deleteNote = (noteId: string) => {
    if (!course || !activeLesson) return;
    const updatedNotes = notes.filter(n => n.id !== noteId);
    setNotes(updatedNotes);
    
    const key = `edumaster_notes_${course._id}_${activeLesson.id}`;
    localStorage.setItem(key, JSON.stringify(updatedNotes));
    showToast('Note removed', 'info');
  };

  // Find all lessons in sequential list
  const getFlatLessons = () => {
    if (!course) return [];
    return course.syllabus.flatMap((mod: any) => mod.lessons || []);
  };

  const handlePrev = () => {
    const flat = getFlatLessons();
    const currIdx = flat.findIndex((l: any) => l.id === activeLesson?.id);
    if (currIdx > 0) {
      setActiveLesson(flat[currIdx - 1]);
    }
  };

  const handleNext = () => {
    const flat = getFlatLessons();
    const currIdx = flat.findIndex((l: any) => l.id === activeLesson?.id);
    if (currIdx < flat.length - 1) {
      setActiveLesson(flat[currIdx + 1]);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">Preparing classroom environment...</p>
        </div>
      </div>
    );
  }

  if (!course || !activeLesson) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <p className="text-sm text-slate-400 font-bold">Curriculum syllabus was not loaded correctly.</p>
      </div>
    );
  }

  const flatLessons = getFlatLessons();
  const currentIdx = flatLessons.findIndex((l: any) => l.id === activeLesson.id);
  const isFirstLesson = currentIdx === 0;
  const isLastLesson = currentIdx === flatLessons.length - 1;

  // Drawer curriculum playlist content
  const SyllabusPlaylist = () => (
    <div className="space-y-6 text-left h-full flex flex-col">
      <div className="flex justify-between items-center px-4 md:px-0">
        <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">Course Syllabus</h3>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
          {enrollment?.progress}% done
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {course.syllabus?.map((mod: any) => (
          <div key={mod.id} className="space-y-1.5 px-4 md:px-0">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider leading-relaxed">{mod.title}</h4>
            <div className="space-y-1">
              {mod.lessons?.map((les: any) => {
                const isPlaying = les.id === activeLesson.id;
                const isCompleted = enrollment?.completedLessons?.includes(les.id);
                return (
                  <div
                    key={les.id}
                    onClick={() => {
                      setActiveLesson(les);
                      setDrawerOpen(false);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 border transition-all ${
                      isPlaying
                        ? 'bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-900/50'
                        : 'bg-transparent border-transparent'
                    }`}
                  >
                    {/* Checkbox completed status toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleComplete(les.id);
                      }}
                      className="text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 focus:outline-none shrink-0"
                    >
                      <CheckCircle className={`w-5 h-5 ${isCompleted ? 'text-emerald-500 fill-emerald-500/10' : 'text-slate-300 dark:text-slate-700'}`} />
                    </button>
                    
                    <div className="flex-1 overflow-hidden">
                      <p className={`text-xs font-bold truncate ${isPlaying ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {les.title}
                      </p>
                      <span className="text-[10px] text-slate-400 font-semibold">{les.duration}</span>
                    </div>

                    {isPlaying && (
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-ping" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Quiz shortcut at bottom */}
      {isLastLesson && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 mt-auto bg-slate-50 dark:bg-slate-900/60">
          <Link
            to={`/courses/${course._id}/quiz`}
            className="w-full py-2.5 bg-gradient-to-r from-brand-blue-600 to-purple-600 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 fill-amber-300 stroke-amber-300" />
            <span>Open Evaluation Quiz</span>
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-left min-h-[calc(100vh-64px)] pb-12 transition-colors flex flex-col md:flex-row">
      
      {/* Drawer menu selector on Mobile */}
      <div className="md:hidden sticky top-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30 px-4 py-2 flex items-center justify-between">
        <Link to="/dashboard" className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        <button
          onClick={() => setDrawerOpen(true)}
          className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
        >
          <Menu className="w-4 h-4" />
          <span>Playlist</span>
        </button>
      </div>

      {/* Left Column: Player & Notes */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-112px)] md:max-h-[calc(100vh-64px)]">
        
        {/* Course video title header */}
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 !margin-0 leading-tight">
            {activeLesson.title}
          </h2>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{course.title}</p>
        </div>

        {/* Video Screen Panel */}
        <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-950">
          <video
            ref={videoRef}
            src={activeLesson.videoUrl || "https://www.w3schools.com/html/mov_bbb.mp4"}
            controls
            autoPlay={autoplay}
            onEnded={handleLessonEnd}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Controls bar below player */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
          {/* Autoplay & speed selectors */}
          <div className="flex items-center gap-4 text-xs font-bold text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2 select-none">
              <input
                type="checkbox"
                id="autoplay"
                checked={autoplay}
                onChange={e => setAutoplay(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
              />
              <label htmlFor="autoplay">Autoplay Next</label>
            </div>
            
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={playbackSpeed}
                onChange={handleSpeedChange}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 outline-none text-slate-700 dark:text-slate-300"
              >
                <option value="0.75">0.75x</option>
                <option value="1">1.0x (Normal)</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
                <option value="2">2.0x</option>
              </select>
            </div>
          </div>

          {/* Navigation controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={isFirstLesson}
              className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </button>

            {/* Checkbox button */}
            <button
              onClick={() => toggleComplete(activeLesson.id)}
              className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 ${
                enrollment?.completedLessons?.includes(activeLesson.id)
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50'
                  : 'bg-indigo-600 text-white border-transparent hover:bg-indigo-500'
              }`}
            >
              <CheckCircle className="w-4 h-4 fill-current" />
              <span>{enrollment?.completedLessons?.includes(activeLesson.id) ? 'Completed' : 'Mark Completed'}</span>
            </button>

            {isLastLesson ? (
              <Link
                to={`/courses/${course._id}/quiz`}
                className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-brand-blue-600 to-purple-600 rounded-xl shadow flex items-center gap-1"
              >
                <span>Take Quiz</span>
                <Sparkles className="w-3.5 h-3.5 fill-amber-300" />
              </Link>
            ) : (
              <button
                onClick={handleNext}
                disabled={isLastLesson}
                className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              </button>
            )}
          </div>
        </div>

        {/* Tab content area below controls */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex border-b border-slate-100 dark:border-slate-800/80 pb-2.5 gap-4">
            {['description', 'notes', 'resources'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`text-sm font-bold pb-2 transition-all capitalize border-b-2 -mb-3 px-1 ${
                  activeTab === tab
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed text-left">
            {activeTab === 'description' && (
              <div className="space-y-2">
                <p className="font-semibold text-slate-700 dark:text-slate-300">About Lesson</p>
                <p>This lesson explores details regarding {activeLesson.title}. Review instructions and write down summaries inside the notes panel to test your understandings during final quiz evaluations.</p>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-4">
                <p className="font-semibold text-slate-700 dark:text-slate-300">Download Resources</p>
                {activeLesson.resources?.length === 0 ? (
                  <p className="text-xs text-slate-400">No resources available for this lesson.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {activeLesson.resources?.map((resName: string, i: number) => (
                      <div key={i} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-slate-400" />
                          <span className="font-bold text-slate-700 dark:text-slate-300">{resName}</span>
                        </div>
                        <a
                          href={`#download_${i}`}
                          onClick={(e) => { e.preventDefault(); showToast('Demo: file downloading...', 'info'); }}
                          className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-indigo-600 rounded-lg"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="space-y-6">
                {/* Note input box */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a study note for this timeline..."
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl outline-none focus:bg-white focus:border-indigo-500 dark:text-slate-100"
                  />
                  <button
                    onClick={addNote}
                    disabled={!noteInput.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Notes List */}
                <div className="space-y-2.5">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">My Study Notes</p>
                  {notes.length === 0 ? (
                    <p className="text-xs text-slate-400">No notes written yet. Key in notes above to review later!</p>
                  ) : (
                    <div className="space-y-2">
                      {notes.map(note => (
                        <div key={note.id} className="flex justify-between items-start p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl group gap-4">
                          <div>
                            <p className="text-slate-700 dark:text-slate-300">{note.text}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block font-semibold">Saved at {note.timestamp}</span>
                          </div>
                          <button
                            onClick={() => deleteNote(note.id)}
                            className="p-1 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-slate-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Right Column: Desktop Playlist Sidebar */}
      <aside className="hidden md:block w-80 shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800/80 p-5 sticky top-16 h-[calc(100vh-64px)]">
        <SyllabusPlaylist />
      </aside>

      {/* Mobile Drawer Playlist Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end md:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="relative w-80 bg-white dark:bg-slate-900 h-full py-6 shadow-2xl overflow-y-auto flex flex-col gap-6"
            >
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 px-6">
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Course Playlist</h3>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-hidden px-2">
                <SyllabusPlaylist />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
