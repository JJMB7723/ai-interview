import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { 
  Sparkles, CheckCircle2, ChevronLeft, ChevronRight, HelpCircle, 
  BookOpen, Star, ShieldAlert, Award, ArrowLeft, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MockInterviewPortal = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Interactive wizard states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // Stores questionId -> answerText
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  const fetchSession = async () => {
    try {
      const response = await api.get(`/interviews/sessions/${id}/`);
      setSession(response.data);
      // Pre-fill answers if they exist
      const initialAnswers = {};
      response.data.questions?.forEach((q) => {
        initialAnswers[q.id] = q.candidate_answer || '';
      });
      setAnswers(initialAnswers);
    } catch (err) {
      console.error(err);
      alert('Failed to load mock interview session.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [id]);

  const handleAnswerChange = (qId, text) => {
    setAnswers({
      ...answers,
      [qId]: text
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await api.post(`/interviews/sessions/${id}/submit-answers/`, {
        answers
      });
      setSession(response.data);
    } catch (err) {
      console.error(err);
      alert('Failed to evaluate mock answers.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center bg-slate-50 dark:bg-[#090a0f] animate-pulse">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!session) return null;

  const isCompleted = !!session.completed_at;
  const questions = session.questions || [];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back button */}
      <div>
        <Link 
          to="/candidate/interviews" 
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Mock Hub</span>
        </Link>
      </div>

      {submitting && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex flex-col items-center justify-center text-white px-4 text-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-brand-primary border-t-transparent mb-6"></div>
          <h2 className="font-display font-black text-2xl animate-pulse">Gemini AI Audit</h2>
          <p className="text-slate-400 mt-2 text-sm max-w-xs">Please hold on while the model grades your answers, gauges confidence levels, and reviews engineering code patterns.</p>
        </div>
      )}

      {/* Screen 1: Active Interview Session */}
      {!isCompleted ? (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold tracking-wider bg-brand-primary/10 text-brand-primary dark:text-[#c084fc] px-2.5 py-1 rounded-full uppercase">Practice Mode</span>
              <h2 className="font-display font-bold text-lg mt-2">{session.stack} Assessment</h2>
            </div>
            <div className="text-sm font-bold text-slate-500">
              Question {currentIdx + 1} of {questions.length}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {questions.length > 0 && (
              <motion.div 
                key={currentIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-8 rounded-2xl space-y-6"
              >
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white flex items-start gap-3 leading-relaxed">
                    <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-brand-primary text-white text-xs shrink-0 mt-1">Q</span>
                    <span>{questions[currentIdx].question_text}</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Type Your Response</label>
                  <textarea 
                    value={answers[questions[currentIdx].id] || ''}
                    onChange={(e) => handleAnswerChange(questions[currentIdx].id, e.target.value)}
                    rows="8"
                    placeholder="Articulate your answer clearly here. Mention relevant packages, structures, runtime properties, or architectures to improve AI scoring..."
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl focus:outline-none focus:border-brand-primary dark:text-white text-sm leading-relaxed resize-none"
                  ></textarea>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation layout */}
          <div className="flex items-center justify-between">
            <button 
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(currentIdx - 1)}
              className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-sm font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>

            {currentIdx === questions.length - 1 ? (
              <button 
                onClick={handleSubmit}
                className="flex items-center gap-1.5 px-6 py-2.5 bg-brand-secondary hover:bg-brand-secondary/95 text-white text-sm font-bold rounded-xl shadow-lg shadow-brand-secondary/15 transition-all cursor-pointer"
              >
                <span>Submit Interview</span>
                <CheckCircle2 size={16} />
              </button>
            ) : (
              <button 
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-sm font-semibold rounded-xl transition-all cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Screen 2: Evaluated Summary Report */
        <div className="space-y-8">
          <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-8 rounded-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 relative z-10">
              <span className="text-[10px] font-extrabold tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full uppercase">Evaluated</span>
              <h2 className="font-display font-black text-2xl text-slate-900 dark:text-white m-0">AI Performance Scorecard</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{session.stack} assessment for {session.experience_level} experience profile</p>
            </div>

            {/* Circular rating gauge */}
            <div className="flex items-center gap-6 relative z-10">
              <div className="text-center">
                <span className="block text-4xl font-black text-brand-primary dark:text-[#c084fc]">{session.overall_score}%</span>
                <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase">Average Score</span>
              </div>
              <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>
              <div className="text-center">
                <span className="block text-lg font-bold text-brand-secondary capitalize">{session.confidence_rating}</span>
                <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase">Confidence Rating</span>
              </div>
            </div>
          </div>

          {/* Feedback & Suggestions */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Critic feedback */}
            <div className="md:col-span-7 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <Award size={18} className="text-brand-primary" />
                Interviewer Summary
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{session.feedback}</p>
            </div>

            {/* Focus areas to build */}
            <div className="md:col-span-5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <BookOpen size={18} className="text-brand-secondary" />
                Development Roadmap
              </h3>
              <ul className="space-y-3 pl-0 m-0 list-none text-xs text-slate-600 dark:text-slate-400">
                {session.improvement_areas?.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 size={14} className="text-brand-secondary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Detailed Question Reviews */}
          <div className="space-y-6">
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Question Breakdown</h3>
            
            {questions.map((item, idx) => (
              <div 
                key={item.id} 
                className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <h4 className="font-display font-semibold text-base text-slate-900 dark:text-white flex items-start gap-2.5 leading-relaxed">
                    <span className="flex items-center justify-center h-6 w-6 bg-brand-primary text-white text-[10px] font-bold rounded-md shrink-0 mt-1">{idx+1}</span>
                    <span>{item.question_text}</span>
                  </h4>
                  <span className="shrink-0 text-sm font-black text-brand-primary dark:text-[#c084fc] bg-brand-primary/5 px-2.5 py-1 rounded-lg">
                    {item.evaluation_score}/100
                  </span>
                </div>

                <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 rounded-xl">
                  <span className="block text-[10px] font-semibold text-slate-450 uppercase">Your Answer</span>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-350">{item.candidate_answer || 'No answer submitted.'}</p>
                </div>

                <div className="space-y-2 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                  <span className="block text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase">AI Critique</span>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-350">{item.evaluation_feedback || 'No feedback compiled.'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterviewPortal;
