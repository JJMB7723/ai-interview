import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { 
  Users, FileText, Calendar, BrainCircuit, Activity, 
  Award, TrendingUp, Sparkles, ChevronRight 
} from 'lucide-react';
import { motion } from 'framer-motion';

const HRDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentCandidates, setRecentCandidates] = useState([]);

  useEffect(() => {
    const fetchHRDashboard = async () => {
      try {
        const statsRes = await api.get('/analytics/hr/');
        setStats(statsRes.data);

        const candRes = await api.get('/candidates/profiles/');
        setRecentCandidates(candRes.data.results || candRes.data);
      } catch (err) {
        console.error("Failed to load HR dashboard metrics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHRDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => <div key={n} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Fallback charts configurations
  const COLORS = ['#aa3bff', '#00f0ff', '#10b981', '#f59e0b'];
  const experienceData = stats?.experience_distribution?.some(e => e.value > 0) 
    ? stats.experience_distribution 
    : [
        { name: 'Junior (< 2y)', value: 4 },
        { name: 'Mid (2-5y)', value: 8 },
        { name: 'Senior (5y+)', value: 3 }
      ];

  const stackData = stats?.stack_distribution?.length > 0 
    ? stats.stack_distribution 
    : [
        { name: 'Python', value: 5 },
        { name: 'JavaScript', value: 8 },
        { name: 'SQL', value: 3 }
      ];

  const activityData = stats?.activity_timeline?.length > 0 
    ? stats.activity_timeline 
    : [
        { date: 'Mon', Interviews: 0, Assessments: 0 },
        { date: 'Tue', Interviews: 1, Assessments: 2 },
        { date: 'Wed', Interviews: 0, Assessments: 1 },
        { date: 'Thu', Interviews: 2, Assessments: 3 },
        { date: 'Fri', Interviews: 1, Assessments: 1 },
        { date: 'Sat', Interviews: 0, Assessments: 0 },
        { date: 'Sun', Interviews: 0, Assessments: 0 }
      ];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-violet-900 to-indigo-950 text-white p-8 rounded-3xl shadow-xl shadow-brand-primary/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="font-display font-black text-3xl text-white m-0">Recruiting Command Center</h1>
          <p className="mt-2 text-violet-200 max-w-lg">Track candidate technical scores, review ATS profiles, and schedule live interviewer-candidate panels.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-primary/10 rounded-xl text-brand-primary">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Candidates</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.total_candidates || 0}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-brand-secondary/10 rounded-xl text-brand-secondary">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Live Meetings</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.total_live_interviews || 0}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hire Rate</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.success_rate || 0}%</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl text-amber-500">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ATS Average</p>
            <h3 className="text-2xl font-extrabold mt-1">{stats?.avg_ats_score || 0}%</h3>
          </div>
        </div>
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
            <Activity size={18} className="text-brand-primary" />
            Recruiting Funnel Activity (Past 7 Days)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="colorInterviews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#aa3bff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#aa3bff" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAssessments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Legend iconType="circle" />
                <Area name="Mock Interviews" type="monotone" dataKey="Interviews" stroke="#aa3bff" strokeWidth={3} fillOpacity={1} fill="url(#colorInterviews)" />
                <Area name="Coding Tests" type="monotone" dataKey="Assessments" stroke="#00f0ff" strokeWidth={3} fillOpacity={1} fill="url(#colorAssessments)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Experience breakdown Pie Chart */}
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col">
          <h3 className="font-display font-bold text-lg mb-6">Experience Spread</h3>
          <div className="flex-1 h-48 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={experienceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {experienceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] text-center font-bold text-slate-500">
            {experienceData.map((entry, index) => (
              <div key={entry.name}>
                <span className="inline-block w-2.5 h-2.5 rounded-full mr-1" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                <span>{entry.name.split(' ')[0]} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Technology Stack Distribution Bar Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <h3 className="font-display font-bold text-lg mb-6">Language/Tech Submissions</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stackData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', border: 'none', borderRadius: '12px', color: '#fff' }} />
                <Bar name="Submissions" dataKey="value" fill="#aa3bff" radius={[8, 8, 0, 0]}>
                  {stackData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recently Registered Candidates list */}
        <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg">Active Talents</h3>
            <Link to="/hr/candidates" className="text-xs font-bold text-brand-primary dark:text-[#c084fc] hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
            {recentCandidates.length === 0 ? (
              <div className="text-center py-8 text-slate-400">No candidates registered yet.</div>
            ) : (
              recentCandidates.slice(0, 4).map((cand) => (
                <div key={cand.id} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-brand-primary/10 text-brand-primary font-bold rounded-lg flex items-center justify-center text-sm">
                      {cand.user?.first_name?.[0] || 'C'}
                    </div>
                    <div className="overflow-hidden">
                      <h5 className="font-semibold text-sm truncate text-slate-950 dark:text-white">{cand.user?.first_name} {cand.user?.last_name}</h5>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{cand.location || 'Location: N/A'}</p>
                    </div>
                  </div>
                  <Link to="/hr/candidates" className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                    <ChevronRight size={18} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;
