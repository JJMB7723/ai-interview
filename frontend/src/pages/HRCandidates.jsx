import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, FileText, Star, Briefcase, MapPin, Search, ChevronDown, ChevronUp } from 'lucide-react';

const HRCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [candidateData, setCandidateData] = useState({}); // Stores expanded candidate details (resumes, assessments)

  const fetchCandidates = async () => {
    try {
      const response = await api.get('/candidates/profiles/');
      setCandidates(response.data.results || response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleExpand = async (candId, candProfile) => {
    if (expandedId === candId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(candId);

    // Fetch candidate-specific resumes and assessments if not loaded yet
    if (!candidateData[candId]) {
      try {
        // Query resumes for this candidate
        const resRes = await api.get('/resumes/');
        // Query assessments results
        const assRes = await api.get('/assessments/results/');
        
        // Filter in memory for this candidate
        const candidateResumes = resRes.data.results ? resRes.data.results.filter(r => r.candidate === candId) : resRes.data.filter(r => r.candidate === candId);
        const candidateAss = assRes.data.results ? assRes.data.results.filter(r => r.candidate === candId) : assRes.data.filter(r => r.candidate === candId);

        setCandidateData({
          ...candidateData,
          [candId]: {
            resumes: candidateResumes,
            assessments: candidateAss
          }
        });
      } catch (err) {
        console.error("Failed to load candidate stats", err);
      }
    }
  };

  const filteredCandidates = candidates.filter((cand) => {
    const query = search.toLowerCase();
    const fullName = `${cand.user?.first_name} ${cand.user?.last_name}`.toLowerCase();
    const skills = (cand.skills || '').toLowerCase();
    return fullName.includes(query) || skills.includes(query);
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        {[1, 2, 3].map(n => <div key={n} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white m-0">Candidates Profiles</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review applicant skills, download extracted PDF resumes, and inspect mock interview/test performance.</p>
      </div>

      {/* Search Filter */}
      <div className="relative w-full max-w-md">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
          <Search size={18} />
        </span>
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by candidate name or skills..."
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
        />
      </div>

      {/* Candidate Listings */}
      <div className="space-y-4">
        {filteredCandidates.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400">
            No matching candidates found.
          </div>
        ) : (
          filteredCandidates.map((cand) => {
            const isExpanded = expandedId === cand.id;
            const details = candidateData[cand.id] || { resumes: [], assessments: [] };
            const activeRes = details.resumes.find(r => r.is_active);

            return (
              <div key={cand.id} className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-all">
                {/* Collapsed Header */}
                <div 
                  onClick={() => handleExpand(cand.id, cand)}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-brand-primary/10 text-brand-primary font-bold flex items-center justify-center text-lg shrink-0">
                      {cand.user?.first_name?.[0] || 'C'}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                        {cand.user?.first_name} {cand.user?.last_name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Briefcase size={12} />
                          {cand.experience_years} years experience
                        </span>
                        {cand.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} />
                            {cand.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex flex-wrap gap-1.5 max-w-xs sm:max-w-md">
                      {cand.skills?.split(',').slice(0, 3).map((skill, index) => (
                        <span key={index} className="text-[10px] font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded">
                          {skill.strip ? skill.strip() : skill.trim()}
                        </span>
                      ))}
                    </div>
                    <button className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div className="border-t border-slate-100 dark:border-slate-800 p-6 bg-slate-50/50 dark:bg-slate-900/5 space-y-6">
                    {/* Professional links */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-400">
                      <div><span className="font-semibold text-slate-550">Education:</span> {cand.education || 'N/A'}</div>
                      <div><span className="font-semibold text-slate-550">Bio:</span> {cand.bio || 'No profile summary entered.'}</div>
                      <div><span className="font-semibold text-slate-550">LinkedIn:</span> {cand.linkedin ? <a href={cand.linkedin} target="_blank" rel="noopener noreferrer" className="text-brand-secondary hover:underline">{cand.linkedin}</a> : 'N/A'}</div>
                      <div><span className="font-semibold text-slate-550">Portfolio:</span> {cand.portfolio ? <a href={cand.portfolio} target="_blank" rel="noopener noreferrer" className="text-brand-secondary hover:underline">{cand.portfolio}</a> : 'N/A'}</div>
                    </div>

                    {/* Resume files & ATS score */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                      <h4 className="font-display font-bold text-sm mb-3">AI Resume Audits</h4>
                      {details.resumes.length === 0 ? (
                        <div className="text-xs text-slate-450">No resumes uploaded yet.</div>
                      ) : (
                        <div className="space-y-3">
                          {details.resumes.map(r => (
                            <div key={r.id} className="p-4 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-2 text-xs">
                                <FileText size={16} className="text-slate-400" />
                                <a href={r.file} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-primary dark:text-[#c084fc] hover:underline">
                                  {r.file.split('/').pop()}
                                </a>
                                {r.is_active && <span className="text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded ml-2">Active</span>}
                              </div>
                              <span className="text-xs font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded">
                                ATS Score: {r.ats_score}/100
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Coding test history */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                      <h4 className="font-display font-bold text-sm mb-3">Coding Assessments Attempts</h4>
                      {details.assessments.length === 0 ? (
                        <div className="text-xs text-slate-450">No coding tests attempted yet.</div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {details.assessments.map(a => (
                            <div key={a.id} className="p-3 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between text-xs">
                              <div>
                                <h5 className="font-bold text-slate-900 dark:text-white">{a.assessment_title}</h5>
                                <p className="text-[10px] text-slate-500 mt-0.5">{new Date(a.completed_at).toLocaleDateString()}</p>
                              </div>
                              <span className="font-black text-brand-primary dark:text-[#c084fc]">{a.score}%</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HRCandidates;
