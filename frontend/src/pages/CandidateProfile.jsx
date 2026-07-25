import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import AuthContext from '../context/AuthContext';
import { 
  FileText, Upload, Briefcase, MapPin, Award, CheckCircle2, 
  AlertTriangle, Lightbulb, Compass, Sparkles, AlertCircle 
} from 'lucide-react';
import { motion } from 'framer-motion';

const CandidateProfile = () => {
  const { user } = useContext(AuthContext);
  
  const [profile, setProfile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  const [experience, setExperience] = useState(0);
  const [location, setLocation] = useState('');
  const [education, setEducation] = useState('');
  const [bio, setBio] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [skills, setSkills] = useState('');
  
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProfileAndResumes = async () => {
    try {
      const profRes = await api.get('/candidates/profiles/');
      const prof = profRes.data.results?.[0] || profRes.data[0];
      if (prof) {
        setProfile(prof);
        setExperience(prof.experience_years);
        setLocation(prof.location || '');
        setEducation(prof.education || '');
        setBio(prof.bio || '');
        setLinkedin(prof.linkedin || '');
        setPortfolio(prof.portfolio || '');
        setSkills(prof.skills || '');
      }

      const resRes = await api.get('/resumes/');
      setResumes(resRes.data.results || resRes.data);
    } catch (err) {
      console.error("Failed to load profile details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndResumes();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profile) return;

    try {
      const updateData = {
        experience_years: experience,
        location,
        education,
        bio,
        linkedin,
        portfolio,
        skills
      };
      const response = await api.patch(`/candidates/profiles/${profile.id}/`, updateData);
      setProfile(response.data);
      setMessage('Profile settings updated successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to update profile settings.');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('is_active', 'true');

    try {
      const res = await api.post('/resumes/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResumes([res.data, ...resumes]);
      // Refetch profile since skills might have updated automatically
      await fetchProfileAndResumes();
      setMessage('Resume uploaded and analyzed by Gemini successfully!');
      setFile(null);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to parse and evaluate resume.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const activeResume = resumes.find(r => r.is_active);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white m-0">My Profile & Resume</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your professional information and analyze your resume ATS scoring.</p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm font-semibold flex items-center gap-3">
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-2xl text-sm font-semibold flex items-center gap-3">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl h-fit">
          <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
            <Briefcase size={18} className="text-brand-primary" />
            Profile Information
          </h3>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Years of Experience</label>
              <input 
                type="number"
                min="0"
                value={experience}
                onChange={(e) => setExperience(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Location</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <MapPin size={16} />
                </span>
                <input 
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Education</label>
              <input 
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="B.S. in Computer Science"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Skills (Comma-separated)</label>
              <input 
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, Node.js, Python, SQL"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Bio / Professional Summary</label>
              <textarea 
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows="4"
                placeholder="Write a brief professional summary..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm resize-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">LinkedIn URL</label>
                <input 
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Portfolio / Git URL</label>
                <input 
                  type="url"
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:border-brand-primary dark:text-white text-sm"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-semibold rounded-xl text-sm transition-colors cursor-pointer"
            >
              Save Profile Settings
            </button>
          </form>
        </div>

        {/* Right Upload Panel */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <Upload size={18} className="text-brand-secondary" />
              Upload PDF Resume
            </h3>

            <form onSubmit={handleFileUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 transition-colors">
                <FileText size={48} className="text-slate-400 dark:text-slate-600 mb-4" />
                <label className="block text-sm font-semibold cursor-pointer text-brand-primary dark:text-[#c084fc] hover:underline mb-1">
                  Click to select file
                  <input 
                    type="file"
                    accept="application/pdf"
                    required
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-slate-500">Supports PDF format up to 5MB</p>
                {file && (
                  <div className="mt-4 p-2 bg-brand-primary/10 border border-brand-primary/20 rounded-lg text-xs font-semibold text-brand-primary flex items-center gap-2">
                    <CheckCircle2 size={12} />
                    <span>{file.name}</span>
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={uploading || !file}
                className="w-full py-3 bg-brand-secondary hover:bg-brand-secondary/95 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Gemini AI Analyzing Resume...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Upload and Run AI Audit</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI evaluation report details */}
          {activeResume ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="font-display font-black text-xl flex items-center gap-2">
                    <Sparkles size={20} className="text-brand-primary animate-pulse" />
                    AI Resume Scorecard
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Audit conducted on {new Date(activeResume.uploaded_at).toLocaleDateString()}</p>
                </div>
                
                {/* Gauge Score Card */}
                <div className="relative flex items-center justify-center h-20 w-20 rounded-full border border-slate-200/50 dark:border-slate-800 shadow-md">
                  <div className="text-center">
                    <span className="block text-2xl font-black text-brand-primary dark:text-[#c084fc]">{activeResume.ats_score}</span>
                    <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">ATS</span>
                  </div>
                </div>
              </div>

              {/* Skills badges */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={14} /> Identified Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeResume.skills_identified?.map((skill, index) => (
                    <span key={index} className="text-xs font-semibold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Strengths & Weaknesses Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> Core Strengths
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-none pl-0 m-0">
                    {activeResume.strengths?.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                  <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle size={14} /> Optimization Gaps
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-none pl-0 m-0">
                    {activeResume.weaknesses?.map((weak, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle size={12} className="text-amber-500 shrink-0 mt-0.5" />
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggestions */}
              <div className="space-y-3 p-4 bg-brand-primary/5 border border-brand-primary/10 rounded-2xl">
                <h4 className="text-xs font-bold text-brand-primary dark:text-[#c084fc] uppercase tracking-wider flex items-center gap-1.5">
                  <Lightbulb size={14} /> Improvement Suggestions
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-none pl-0 m-0">
                  {activeResume.suggestions?.map((sug, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Lightbulb size={12} className="text-brand-primary shrink-0 mt-0.5" />
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended roles */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass size={14} /> Recommended Career Paths
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeResume.recommended_roles?.map((role, idx) => (
                    <span key={idx} className="text-xs font-bold px-3 py-1.5 bg-brand-secondary/10 text-brand-secondary rounded-lg border border-brand-secondary/20">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-2xl">
              <FileText size={40} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <p className="text-slate-500 dark:text-slate-400 font-semibold text-sm">No Resume Uploaded</p>
              <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Upload your PDF resume above to run instant Gemini ATS optimization feedback.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;
