import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import {
  Timer, Award, RotateCcw, AlertTriangle, CheckCircle2, XCircle,
  HelpCircle, Trophy, GraduationCap, Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const Quiz: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // Quiz running states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(180); // 3 minutes
  const [quizState, setQuizState] = useState<'intro' | 'running' | 'completed'>('intro');
  const [result, setResult] = useState<any>(null);

  // Security guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load quiz details
  useEffect(() => {
    if (!isAuthenticated || !courseId) return;

    async function loadQuizData() {
      try {
        const fetchedQuiz = await api.get(`/quizzes/${courseId}`);
        setQuiz(fetchedQuiz);
      } catch (err: any) {
        showToast(err.message || 'Error loading quiz details', 'error');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    }
    loadQuizData();
  }, [courseId, isAuthenticated, navigate, showToast]);

  // Timer effect
  useEffect(() => {
    if (quizState !== 'running') return;

    if (timeRemaining <= 0) {
      handleSubmitQuiz();
      return;
    }

    const timerId = setInterval(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeRemaining, quizState]);

  const loadLeaderboard = async () => {
    try {
      const data = await api.get(`/quizzes/${courseId}/leaderboard`);
      setLeaderboard(data);
    } catch (err) {
      console.error(err);
    }
  };

  const startQuiz = () => {
    setSelectedAnswers(Array(quiz.questions.length).fill(-1));
    setTimeRemaining(180);
    setCurrentIdx(0);
    setQuizState('running');
  };

  const selectOption = (optIdx: number) => {
    setSelectedAnswers(prev => {
      const copy = [...prev];
      copy[currentIdx] = optIdx;
      return copy;
    });
  };

  const handleNext = () => {
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    // Check if any question remains unanswered
    const unanswered = selectedAnswers.filter(ans => ans === -1).length;
    if (unanswered > 0 && timeRemaining > 0) {
      const confirmSubmit = window.confirm(`You have ${unanswered} unanswered questions. Submit anyway?`);
      if (!confirmSubmit) return;
    }

    setSubmitting(true);
    setQuizState('completed');
    try {
      const data = await api.post(`/quizzes/${courseId}/submit`, {
        answers: selectedAnswers
      });
      setResult(data);
      
      // Fire confetti if passed!
      if (data.passed) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        showToast('Congratulations! You passed the evaluation quiz!', 'success');
      } else {
        showToast('You did not pass this attempt. Try retrying the quiz!', 'warning');
      }

      // Load leaderboard
      loadLeaderboard();
    } catch (err: any) {
      showToast(err.message || 'Error submitting quiz results', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-500">Loading quiz questions...</p>
        </div>
      </div>
    );
  }

  if (!quiz) return null;

  const questions = quiz.questions || [];
  const currentQuestion = questions[currentIdx];
  const progressPercent = Math.round(((currentIdx + 1) / questions.length) * 100);

  // Time format helper
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 text-left min-h-[calc(100vh-64px)]">
      
      {/* Intro Screen */}
      {quizState === 'intro' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6 text-center max-w-xl mx-auto">
          <div className="inline-flex p-4 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-2xl">
            <Trophy className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100">{quiz.title}</h2>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Evaluation Assessment</p>
          </div>
          
          <div className="text-sm text-slate-500 dark:text-slate-400 space-y-3 max-w-md mx-auto leading-relaxed">
            <p>This assessment contains <span className="font-bold text-slate-800 dark:text-slate-200">{questions.length} multiple choice questions</span> covering key lectures from the course syllabus.</p>
            <p>You have <span className="font-bold text-slate-800 dark:text-slate-200">3 minutes</span> to complete the assessment. You must score <span className="font-bold text-emerald-600 dark:text-emerald-400">70% or higher</span> to pass and unlock your certificate.</p>
          </div>

          <button
            onClick={startQuiz}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer active:scale-95 transition-all"
          >
            Start Quiz
          </button>
        </div>
      )}

      {/* Running Quiz */}
      {quizState === 'running' && currentQuestion && (
        <div className="space-y-6">
          {/* Top Bar: Progress, Timer */}
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase">Question {currentIdx + 1} of {questions.length}</span>
            </div>

            <div className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
              timeRemaining < 30
                ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/60 dark:text-rose-400 animate-pulse'
                : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-300'
            }`}>
              <Timer className="w-4 h-4" />
              <span>{formatTime(timeRemaining)}</span>
            </div>
          </div>

          {/* Progress gauge */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-600 h-full rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
          </div>

          {/* Question Box Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <h3 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 flex items-start gap-3">
              <HelpCircle className="w-5.5 h-5.5 text-indigo-500 shrink-0 mt-0.5" />
              <span>{currentQuestion.question}</span>
            </h3>

            {/* Options list */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt: string, idx: number) => {
                const isSelected = selectedAnswers[currentIdx] === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => selectOption(idx)}
                    className={`w-full text-left p-4 rounded-2xl text-xs sm:text-sm font-semibold transition-all border flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-800'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-350'
                    }`}
                  >
                    <span>{opt}</span>
                    <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ml-4 ${
                      isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'
                    }`}>
                      {isSelected && '✓'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrev}
              disabled={currentIdx === 0}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl disabled:opacity-40 transition-colors"
            >
              Previous
            </button>

            {currentIdx === questions.length - 1 ? (
              <button
                onClick={handleSubmitQuiz}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Submit Quiz
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Next Question
              </button>
            )}
          </div>
        </div>
      )}

      {/* Completed Results view */}
      {quizState === 'completed' && (
        <div className="space-y-8">
          {submitting || !result ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 shadow-sm text-center space-y-4">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <p className="text-sm font-bold text-slate-500">Grading your responses...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* Scorecard card */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm text-center space-y-6 flex flex-col justify-center">
                <div className="inline-flex p-4 mx-auto bg-slate-50 dark:bg-slate-800/40 rounded-2xl mb-2">
                  {result.passed ? (
                    <Award className="w-12 h-12 text-emerald-500 fill-emerald-500/10" />
                  ) : (
                    <AlertTriangle className="w-12 h-12 text-rose-500 animate-bounce" />
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {result.passed ? 'Assessment Passed!' : 'Assessment Failed'}
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                    Score: {result.score}% ({result.correctCount} / {result.totalQuestions} Correct)
                  </p>
                </div>

                {/* Score Circular gauge bar */}
                <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="60" className="stroke-slate-100 dark:stroke-slate-800 stroke-[10] fill-none" />
                    <circle
                      cx="72" cy="72" r="60"
                      className={`stroke-[10] fill-none transition-all duration-1000 ${result.passed ? 'stroke-emerald-500' : 'stroke-rose-500'}`}
                      strokeDasharray={2 * Math.PI * 60}
                      strokeDashoffset={(2 * Math.PI * 60) * (1 - result.score / 100)}
                    />
                  </svg>
                  <span className="absolute text-2xl font-black text-slate-800 dark:text-slate-100">{result.score}%</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                  <button
                    onClick={startQuiz}
                    className="px-6 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl font-bold text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 flex items-center justify-center gap-1.5 active:scale-95 transition-transform shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retry Quiz</span>
                  </button>

                  {result.certificateIssued && result.certificate && (
                    <Link
                      to={`/certificate/${result.certificate.certificateId}`}
                      className="px-6 py-2.5 bg-gradient-to-r from-brand-blue-600 to-purple-600 text-white font-bold text-xs rounded-xl shadow shadow-indigo-500/10 flex items-center justify-center gap-1.5 hover:scale-[1.02] active:scale-95 transition-all"
                    >
                      <GraduationCap className="w-4 h-4 fill-amber-300 stroke-amber-300" />
                      <span>View Certificate</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Leaderboard Panel */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Top Performers</h4>
                </div>

                {leaderboard.length === 0 ? (
                  <p className="text-xs text-slate-400">Loading top scores...</p>
                ) : (
                  <div className="space-y-3">
                    {leaderboard.map((user, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-5 font-bold text-[10px] text-center ${idx === 0 ? 'text-amber-500 font-extrabold text-xs' : 'text-slate-400'}`}>
                            {idx + 1}
                          </span>
                          <img src={user.avatar} className="w-6 h-6 rounded-full object-cover" alt="" />
                          <span className="font-bold text-slate-700 dark:text-slate-300 truncate max-w-[100px]">{user.name}</span>
                        </div>
                        <span className="font-black text-indigo-600 dark:text-sky-400">{user.score}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Review individual questions section */}
              <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">Evaluation Analysis</h4>
                <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-850">
                  {result.evaluation?.map((ev: any, idx: number) => (
                    <div key={idx} className={`space-y-2 ${idx > 0 ? 'pt-4' : ''}`}>
                      <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex gap-2">
                        <span className="text-slate-400">{idx + 1}.</span>
                        <span>{ev.question}</span>
                      </p>
                      
                      <div className="pl-6 flex flex-wrap gap-4 text-xs font-semibold">
                        <div className={`flex items-center gap-1.5 ${ev.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {ev.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span>My Choice: Option {ev.selectedOption !== -1 ? ev.selectedOption + 1 : 'Unanswered'}</span>
                        </div>
                        {!ev.isCorrect && (
                          <div className="text-slate-400 flex items-center gap-1">
                            <span>Correct: Option {ev.correctOption + 1}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      )}

    </div>
  );
};
