import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Code, Clock, Award, PlayCircle, Eye, AlertTriangle, ShieldCheck } from 'lucide-react';

const CandidateAssessments = () => {
  const navigate = useNavigate();

  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startingTest, setStartingTest] = useState(false);

  const fetchData = async () => {
    try {
      const testsRes = await api.get('/assessments/tests/');
      setTests(testsRes.data.results || testsRes.data);

      const resultsRes = await api.get('/assessments/results/');
      setResults(resultsRes.data.results || resultsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartTest = async (testId) => {
    setStartingTest(true);
    try {
      const res = await api.post('/assessments/results/start/', {
        assessment_id: testId
      });
      // Redirect to the coding editor portal
      navigate(`/candidate/assessments/${res.data.id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to initialize assessment. You may have already completed it.');
    } finally {
      setStartingTest(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-56 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-56 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-56 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white m-0">Coding Assessments</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Complete timed assessments to demonstrate your coding skills to recruiters.</p>
      </div>

      {startingTest && (
        <div className="fixed inset-0 bg-slate-950/70 z-50 flex flex-col items-center justify-center text-white px-4 text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-primary border-t-transparent mb-4"></div>
          <p className="font-bold text-sm">Spinning up secure coding environment...</p>
        </div>
      )}

      {/* Grid: Available Tests */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Active Coding Assessments</h3>
        
        {tests.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-2xl">
            <Code size={40} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-slate-500 dark:text-slate-400 font-semibold text-sm">No Active Tests Available</p>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Our HR team has not published coding assessments yet. Please check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tests.map((test) => {
              const attempt = results.find(r => r.assessment === test.id);
              const isDone = attempt && !!attempt.completed_at;
              return (
                <div key={test.id} className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col justify-between h-56">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350">
                        {test.language}
                      </span>
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${test.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-600' : test.difficulty === 'Hard' ? 'bg-rose-500/10 text-rose-600' : 'bg-amber-500/10 text-amber-600'}`}>
                        {test.difficulty}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-base text-slate-900 dark:text-white line-clamp-1">{test.title}</h4>
                    
                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-550 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {test.duration_minutes} mins
                      </span>
                      <span className="flex items-center gap-1">
                        <Code size={14} />
                        {test.question_count || test.questions?.length || 0} tasks
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 dark:border-slate-800/50 pt-4">
                    {isDone ? (
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400">Attempted Score</span>
                        <span className="font-black text-emerald-500 text-base">{attempt.score}%</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => handleStartTest(test.id)}
                        className="w-full py-2 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <PlayCircle size={14} />
                        <span>Start Test</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Table: Completed attempt results */}
      <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
        <h3 className="font-display font-bold text-lg mb-6">Assessment Scorecards</h3>
        
        {results.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500">
            No assessment attempts found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="pb-3 pl-2">Test Name</th>
                  <th className="pb-3">Language</th>
                  <th className="pb-3">Started</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right pr-2">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                {results.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="py-4 pl-2 font-semibold text-slate-900 dark:text-white">{item.assessment_title}</td>
                    <td className="py-4">{item.assessment_language}</td>
                    <td className="py-4 text-slate-500 dark:text-slate-400">
                      {new Date(item.started_at).toLocaleString()}
                    </td>
                    <td className="py-4">
                      {item.completed_at ? (
                        <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded">Completed</span>
                      ) : (
                        <span className="text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-405 px-2 py-0.5 rounded">Active</span>
                      )}
                    </td>
                    <td className="py-4 text-right pr-2 font-bold text-brand-primary dark:text-[#c084fc]">
                      {item.completed_at ? `${item.score}%` : (
                        <Link 
                          to={`/candidate/assessments/${item.id}`}
                          className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition-colors"
                        >
                          Resume
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateAssessments;
