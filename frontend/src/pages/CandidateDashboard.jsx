import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import AuthContext from '../context/AuthContext';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { 
  BrainCircuit, Code, FileText, Star, Activity, PlusCircle, Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

const CandidateDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);
  const [liveInterviews, setLiveInterviews] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch analytics
        const statsRes = await api.get('/analytics/candidate/');
        setStats(statsRes.data);

        // Fetch recent mock interviews
        const mockRes = await api.get('/interviews/sessions/');
        setInterviews(mockRes.data.results || mockRes.data);

        // Fetch live scheduled interviews
        const liveRes = await api.get('/interviews/live/');
        setLiveInterviews(liveRes.data.results || liveRes.data);
      } catch (err) {
        console.error("Failed to load candidate dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Sample data fallback if timeline history is blank
  const chartData = stats?.score_history?.length > 0 ? stats.score_history : [
    { name: 'Start', score: 0, type: 'N/A' }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-brand-primary to-violet-800 text-white p-8 rounded-3xl shadow-xl shadow-brand-primary/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="font-display font-black text-3xl md:text-4xl text-white m-0">
            Hello, {user.first_name || 'Candidate'}!
          </h1>
          <p className="mt-2 text-violet-100 max-w-lg">
            Track your assessment statistics, schedule human HR calls, and practice technical questions with Gemini.
          </p>
        </div>
      </div>

      {/* KPI Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-primary/10 rounded-xl text-brand-primary">
            <BrainCircuit size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mock Interviews</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.total_mock_interviews || 0}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-secondary/10 rounded-xl text-brand-secondary">
            <Code size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Coding Tests</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.total_assessments_completed || 0}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
            <Star size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Avg Interview Score</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.avg_interview_score || 0}%</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active ATS Rating</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.latest_ats_score || 0}/100</h3>
          </div>
        </div>
      </div>

      {/* Grid: Charts & Scheduled Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
            <Activity size={18} className="text-brand-primary" />
            Performance History
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: 'none', 
                    borderRadius: '12px',
                    color: '#fff'
                  }} 
                />
                <Legend iconType="circle" />
                <Line 
                  name="Score (%)" 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#aa3bff" 
                  strokeWidth={3} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live scheduled calls */}
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col">
          <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-brand-secondary" />
            Scheduled Meetings
          </h3>
          
          <div className="flex-1 space-y-4 overflow-y-auto max-h-64 pr-1">
            {liveInterviews.filter(i => i.status === 'SCHEDULED').length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <p className="text-slate-400 dark:text-slate-500 text-sm">No live interviews scheduled yet.</p>
                <Link to="/candidate/interviews" className="mt-3 text-xs font-bold text-brand-secondary hover:underline">
                  Request a slot &rarr;
                </Link>
              </div>
            ) : (
              liveInterviews.filter(i => i.status === 'SCHEDULED').map((item) => (
                <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/50 dark:border-slate-800">
                  <h4 className="font-semibold text-sm">{item.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {new Date(item.scheduled_time).toLocaleString()}
                  </p>
                  {item.meeting_link && (
                    <a 
                      href={item.meeting_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex mt-3 text-xs bg-brand-primary text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-brand-primary/90 transition-colors"
                    >
                      Join Meeting
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Mock Interviews Logs */}
      <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-lg">Recent AI Mock Sessions</h3>
          <Link 
            to="/candidate/interviews"
            className="text-sm font-semibold text-brand-primary dark:text-[#c084fc] hover:underline"
          >
            Start Practice
          </Link>
        </div>

        {interviews.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <BrainCircuit size={40} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">No mock interviews completed yet.</p>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Practice mock interviews tailored by Gemini based on your resume.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                  <th className="pb-3 pl-2">Stack</th>
                  <th className="pb-3">Experience</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3 text-right pr-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                {interviews.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20">
                    <td className="py-4 pl-2 font-semibold text-slate-900 dark:text-white">{item.stack}</td>
                    <td className="py-4">{item.experience_level}</td>
                    <td className="py-4 font-bold text-brand-primary dark:text-[#c084fc]">{item.overall_score}%</td>
                    <td className="py-4 text-slate-500 dark:text-slate-400">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 text-right pr-2">
                      <Link 
                        to={`/candidate/interviews/session/${item.id}`}
                        className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors font-semibold"
                      >
                        View Report
                      </Link>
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

export default CandidateDashboard;
