import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Clock, Code, Award, CheckCircle, ArrowLeft, Send, Sparkles, BookOpen } from 'lucide-react';

const CodingAssessmentPortal = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Active question in the editor
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // maps question.id -> codeText

  // Timed test states
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  const fetchAttempt = async () => {
    try {
      const response = await api.get(`/assessments/results/${id}/`);
      setResult(response.data);

      // Fetch corresponding test config
      const testRes = await api.get(`/assessments/tests/${response.data.assessment}/`);
      setAssessment(testRes.data);
      const questionList = testRes.data.questions || [];
      setQuestions(questionList);

      // Pre-fill answers with candidate code or starting skeletons
      const codeAnswers = {};
      questionList.forEach((q) => {
        codeAnswers[q.id] = response.data.submitted_answers?.[q.id] || response.data.submitted_answers?.[String(q.id)] || q.starting_code || '';
      });
      setAnswers(codeAnswers);

      // Initialize timer if test is active
      if (!response.data.completed_at) {
        const startTime = new Date(response.data.started_at).getTime();
        const durationMs = testRes.data.duration_minutes * 60 * 1000;
        const endTime = startTime + durationMs;
        
        const updateTimer = () => {
          const now = Date.now();
          const remainingSecs = Math.max(0, Math.floor((endTime - now) / 1000));
          setTimeLeft(remainingSecs);

          if (remainingSecs <= 0) {
            clearInterval(timerRef.current);
            // Auto submit when time runs out!
            handleAutoSubmit();
          }
        };

        updateTimer();
        timerRef.current = setInterval(updateTimer, 1000);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to load coding environment.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttempt();
    return () => clearInterval(timerRef.current);
  }, [id]);

  const handleCodeChange = (text) => {
    if (questions.length === 0) return;
    const qId = questions[activeIdx].id;
    setAnswers({
      ...answers,
      [qId]: text
    });
  };

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const response = await api.post(`/assessments/results/${id}/submit/`, {
        answers
      });
      setResult(response.data);
    } catch (err) {
      console.error(err);
      alert('Failed to submit coding test.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAutoSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await api.post(`/assessments/results/${id}/submit/`, {
        answers
      });
      setResult(response.data);
      alert('Time limit reached! Your code was automatically submitted and evaluated.');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center bg-slate-50 dark:bg-[#090a0f] animate-pulse">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!result || !assessment) return null;

  const isCompleted = !!result.completed_at;

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col overflow-hidden max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between shrink-0 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 px-6 py-4 rounded-2xl">
        <div className="flex items-center gap-4">
          <Link to="/candidate/assessments" className="text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h2 className="font-display font-bold text-lg leading-tight">{assessment.title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">{assessment.language} &bull; {assessment.difficulty} level</p>
          </div>
        </div>

        {/* Dynamic Timer or Done Label */}
        {isCompleted ? (
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg uppercase">Completed</span>
            <span className="font-black text-brand-primary dark:text-[#c084fc] text-xl">{result.score}%</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-4 py-2 rounded-xl border border-amber-500/20 font-mono font-bold">
            <Clock size={16} />
            <span>{formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {submitting && (
        <div className="fixed inset-0 bg-slate-950/80 z-50 flex flex-col items-center justify-center text-white px-4 text-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-brand-primary border-t-transparent mb-6"></div>
          <h2 className="font-display font-black text-2xl animate-pulse">Running Test Cases</h2>
          <p className="text-slate-400 mt-2 text-sm max-w-xs">Please hold on while the compiler parses your script functions and analyzes logic correctness.</p>
        </div>
      )}

      {/* Main Workspace split */}
      {!isCompleted ? (
        <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-0">
          {/* Left panel: Prompt & Tasks */}
          <div className="w-full lg:w-5/12 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden">
            {/* List of Tasks */}
            <div className="flex border-b border-slate-150 dark:border-slate-850 overflow-x-auto shrink-0 bg-slate-50/50 dark:bg-slate-900/10">
              {questions.map((q, idx) => (
                <button 
                  key={q.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`px-5 py-4 border-b-2 font-display text-sm font-semibold transition-colors truncate shrink-0 cursor-pointer ${idx === activeIdx ? 'border-brand-primary text-brand-primary dark:text-[#c084fc]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                >
                  Task {idx + 1}
                </button>
              ))}
            </div>

            {/* Prompt details */}
            {questions.length > 0 && (
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                  <h4 className="font-bold text-base text-slate-900 dark:text-white uppercase tracking-tight">
                    {questions[activeIdx].title}
                  </h4>
                  <div className="text-xs font-bold text-slate-400">Weight: {questions[activeIdx].points} points</div>
                </div>

                <div className="prose dark:prose-invert text-sm leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
                  {questions[activeIdx].prompt}
                </div>

                {questions[activeIdx].test_cases?.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                    <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Example Test Cases</h5>
                    <div className="space-y-3 font-mono text-xs bg-slate-50 dark:bg-slate-900 border border-slate-250/20 dark:border-slate-850 p-4 rounded-xl">
                      {questions[activeIdx].test_cases.slice(0, 2).map((tc, idx) => (
                        <div key={idx} className="space-y-1">
                          <div><span className="text-slate-400 font-semibold">Input:</span> {tc.input}</div>
                          <div><span className="text-slate-450 font-semibold">Expected Output:</span> {tc.output}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right panel: Code Editor Textarea */}
          <div className="flex-1 bg-[#0b0c10] border border-slate-800 rounded-2xl flex flex-col overflow-hidden relative">
            <div className="flex items-center justify-between shrink-0 bg-slate-950 px-6 py-3 border-b border-slate-900">
              <span className="text-xs text-slate-400 font-mono font-bold flex items-center gap-1.5">
                <Code size={14} className="text-brand-secondary" />
                editor.src
              </span>
              
              <button 
                onClick={handleSubmit}
                className="bg-brand-secondary hover:bg-brand-secondary/90 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Send size={12} />
                <span>Submit Assessment</span>
              </button>
            </div>

            <textarea 
              value={answers[questions[activeIdx]?.id] || ''}
              onChange={(e) => handleCodeChange(e.target.value)}
              className="flex-1 w-full bg-[#0b0c10] p-6 text-emerald-400 font-mono text-sm border-0 focus:outline-none focus:ring-0 resize-none leading-relaxed"
              placeholder="# Enter your solution script code here..."
              spellCheck="false"
            ></textarea>
          </div>
        </div>
      ) : (
        /* Screen 2: Code test results details */
        <div className="flex-1 overflow-y-auto space-y-6 min-h-0 pr-1">
          <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Sparkles size={18} className="text-brand-primary" />
              Automated Code Review Notes
            </h3>
            <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-wrap border-l-4 border-brand-primary pl-4 py-1">
              {result.feedback}
            </div>
          </div>

          {/* Detailed Question Review Code */}
          <div className="space-y-6">
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Submitted Code Submissions</h3>
            {questions.map((q, idx) => {
              const code = result.submitted_answers?.[q.id] || result.submitted_answers?.[String(q.id)] || '';
              return (
                <div key={q.id} className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/50 pb-3">
                    <h4 className="font-display font-bold text-base text-slate-900 dark:text-white">
                      Task {idx + 1}: {q.title}
                    </h4>
                    <span className="text-xs font-bold text-slate-400">Value: {q.points} points</span>
                  </div>

                  <div className="bg-[#0b0c10] p-4 rounded-xl border border-slate-900 overflow-x-auto">
                    <pre className="text-xs font-mono text-emerald-400 leading-relaxed">{code || '# No code submitted.'}</pre>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CodingAssessmentPortal;
