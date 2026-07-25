import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { BrainCircuit, Play, Calendar, Clock, Link2, HelpCircle, CheckCircle, PlusCircle } from 'lucide-react';

const CandidateInterviews = () => {
  const navigate = useNavigate();
  
  const [sessions, setSessions] = useState([]);
  const [liveInterviews, setLiveInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Mock session form state
  const [stack, setStack] = useState('Python Django');
  const [level, setLevel] = useState('Mid Level');
  const [creatingSession, setCreatingSession] = useState(false);

  // Live interview form state
  const [title, setTitle] = useState('Technical Frontend Interview');
  const [slot, setSlot] = useState('');
  const [requestingLive, setRequestingLive] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchData = async () => {
    try {
      const sessRes = await api.get('/interviews/sessions/');
      setSessions(sessRes.data.results || sessRes.data);

      const liveRes = await api.get('/interviews/live/');
      setLiveInterviews(liveRes.data.results || liveRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStartMock = async (e) => {
    e.preventDefault();
    setCreatingSession(true);
    try {
      const response = await api.post('/interviews/sessions/', {
        stack,
        experience_level: level
      });
      // Redirect to the mock session details
      navigate(`/candidate/interviews/session/${response.data.id}`);
    } catch (err) {
      console.error(err);
      alert('Failed to initialize mock interview. Please try again.');
    } finally {
      setCreatingSession(false);
    }
  };

  const handleRequestLive = async (e) => {
    e.preventDefault();
    if (!slot) return;
    setRequestingLive(true);
    setMsg('');

    try {
      await api.post('/interviews/live/', {
        title,
        proposed_slots: [new Date(slot).toISOString()]
      });
      setMsg('Live interview request sent successfully!');
      setTitle('Technical Frontend Interview');
      setSlot('');
      fetchData();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to send live interview request.');
    } finally {
      setRequestingLive(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white m-0">Mock Interviews & Live Scheduler</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Configure automated mock interviews or book direct slots with human HR managers.</p>
      </div>

      {msg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm font-semibold flex items-center gap-3">
          <CheckCircle size={16} />
          <span>{msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Mock Interview config */}
        <div className="lg:col-span-6 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl h-fit">
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
            <BrainCircuit size={18} className="text-brand-primary animate-pulse" />
            Initialize AI Mock Session
          </h3>

          <form onSubmit={handleStartMock} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Technology Stack</label>
              <input 
                type="text"
                required
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="e.g. React & Node.js, Django REST Framework, MySQL"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Experience Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm appearance-none cursor-pointer"
              >
                <option value="Junior">Junior Level (Basic core algorithms & syntax)</option>
                <option value="Mid Level">Mid Level (API design, database optimization, workflows)</option>
                <option value="Senior">Senior Level (System design, patterns, scale, architecture)</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={creatingSession}
              className="w-full py-3 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/10"
            >
              {creatingSession ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Generating Tailored Questions...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>Start Mock Session</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Interview scheduler */}
        <div className="lg:col-span-6 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl h-fit">
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
            <Calendar size={18} className="text-brand-secondary" />
            Book Recruiter Meeting
          </h3>

          <form onSubmit={handleRequestLive} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Interview Topic / Title</label>
              <input 
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Technical Frontend Interview"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Propose Date & Time</label>
              <input 
                type="datetime-local"
                required
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm appearance-none cursor-pointer"
              />
            </div>

            <button 
              type="submit"
              disabled={requestingLive || !slot}
              className="w-full py-3 bg-brand-secondary hover:bg-brand-secondary/95 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-brand-secondary/10"
            >
              {requestingLive ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                <>
                  <PlusCircle size={16} />
                  <span>Request Booking Slot</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* List: Scheduled meetings & Past Mock interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Live interview list */}
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-bold text-lg mb-6">Your Live Scheduled Interviews</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {liveInterviews.length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500">
                No active live interview requests yet.
              </div>
            ) : (
              liveInterviews.map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {item.scheduled_time ? new Date(item.scheduled_time).toLocaleString() : 'Pending confirmation'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${item.status === 'SCHEDULED' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : item.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'}`}>
                      {item.status.toLowerCase()}
                    </span>
                    {item.meeting_link && item.status === 'SCHEDULED' && (
                      <a 
                        href={item.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs bg-brand-primary text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-brand-primary/95 transition-colors"
                      >
                        Join Call
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Mock sessions list */}
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-bold text-lg mb-6">AI Mock Session History</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {sessions.length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500">
                No mock interview sessions practiced yet.
              </div>
            ) : (
              sessions.map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.stack}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Level: {item.experience_level} &bull; {new Date(item.created_at).toLocaleDateString()}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-brand-primary dark:text-[#c084fc]">
                      {item.completed_at ? `${item.overall_score}%` : 'In Progress'}
                    </span>
                    <Link 
                      to={`/candidate/interviews/session/${item.id}`}
                      className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg font-semibold"
                    >
                      {item.completed_at ? 'View Details' : 'Resume'}
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateInterviews;
