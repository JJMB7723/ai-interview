import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, Video, Clock, AlertCircle, CheckCircle, Trash2 } from 'lucide-react';

const HRInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  
  // Confirmed slot input states
  const [selectedTime, setSelectedTime] = useState({});
  const [meetingLink, setMeetingLink] = useState({});
  const [notes, setNotes] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/interviews/live/');
      setInterviews(response.data.results || response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const handleInputChange = (id, field, value) => {
    if (field === 'time') {
      setSelectedTime({ ...selectedTime, [id]: value });
    } else if (field === 'link') {
      setMeetingLink({ ...meetingLink, [id]: value });
    } else if (field === 'notes') {
      setNotes({ ...notes, [id]: value });
    }
  };

  const handleAccept = async (id) => {
    const time = selectedTime[id];
    const link = meetingLink[id] || 'https://meet.google.com/abc-defg-hij';
    const noteText = notes[id] || 'Be ready to share your screen.';

    if (!time) {
      alert('Please specify the confirmed date and time.');
      return;
    }

    setSubmittingId(id);
    try {
      await api.post(`/interviews/live/${id}/accept/`, {
        scheduled_time: new Date(time).toISOString(),
        meeting_link: link,
        notes: noteText
      });
      setMessage('Interview successfully scheduled and email alert sent.');
      fetchInterviews();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to schedule interview.');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to decline this interview request?')) return;
    try {
      await api.post(`/interviews/live/${id}/reject/`);
      setMessage('Interview request declined. Email alert sent.');
      fetchInterviews();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        {[1, 2, 3].map(n => <div key={n} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>)}
      </div>
    );
  }

  const requested = interviews.filter(i => i.status === 'REQUESTED');
  const scheduled = interviews.filter(i => i.status === 'SCHEDULED');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display font-black text-3xl text-slate-900 dark:text-white m-0">Live Interview Scheduler</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review candidate slot requests, schedule Google Meet calls, and monitor upcoming interviewer calendars.</p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-2xl text-sm font-semibold flex items-center gap-3">
          <CheckCircle size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* Grid: Requests & Scheduled Calendars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Slot Requests list */}
        <div className="lg:col-span-7 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex flex-col h-fit">
          <h3 className="font-display font-bold text-lg mb-6">Booking Requests</h3>
          
          <div className="space-y-6 overflow-y-auto max-h-[500px] pr-1">
            {requested.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                No active booking requests.
              </div>
            ) : (
              requested.map((item) => (
                <div key={item.id} className="p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                      <p className="text-xs text-slate-550 dark:text-slate-400 mt-1">
                        Proposed by: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.candidate_name}</span> ({item.candidate_email})
                      </p>
                    </div>
                    <button 
                      onClick={() => handleReject(item.id)}
                      className="text-xs bg-rose-50 dark:bg-rose-950/20 text-rose-600 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg transition-colors font-bold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>

                  {/* Proposed slots list */}
                  <div className="text-xs text-slate-500 bg-white dark:bg-[#11131e] p-3 rounded-lg border border-slate-200/50 dark:border-slate-850">
                    <span className="font-semibold text-slate-700 dark:text-slate-350 block mb-1">Proposed Slots:</span>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {item.proposed_slots?.map((slot, index) => (
                        <li key={index}>{new Date(slot).toLocaleString()}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Acceptance inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200/50 dark:border-slate-850">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Confirm Slot Date/Time</label>
                      <input 
                        type="datetime-local"
                        value={selectedTime[item.id] || ''}
                        onChange={(e) => handleInputChange(item.id, 'time', e.target.value)}
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Meeting Link (Zoom/Meet)</label>
                      <input 
                        type="url"
                        value={meetingLink[item.id] || ''}
                        onChange={(e) => handleInputChange(item.id, 'link', e.target.value)}
                        placeholder="https://meet.google.com/..."
                        className="w-full px-3 py-1.5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Meeting Notes</label>
                    <input 
                      type="text"
                      value={notes[item.id] || ''}
                      onChange={(e) => handleInputChange(item.id, 'notes', e.target.value)}
                      placeholder="e.g. Please bring code scripts or architecture docs..."
                      className="w-full px-3 py-1.5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-white"
                    />
                  </div>

                  <button 
                    onClick={() => handleAccept(item.id)}
                    disabled={submittingId === item.id || !selectedTime[item.id]}
                    className="w-full py-2 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {submittingId === item.id ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    ) : (
                      <>
                        <Video size={14} />
                        <span>Confirm and Schedule</span>
                      </>
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Scheduled live call calendar list */}
        <div className="lg:col-span-5 bg-white dark:bg-[#11131e] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl h-fit">
          <h3 className="font-display font-bold text-lg mb-6">Confirmed Schedules</h3>
          
          <div className="space-y-4 overflow-y-auto max-h-[500px] pr-1">
            {scheduled.length === 0 ? (
              <div className="text-center py-8 text-slate-450">
                No upcoming confirmed interviews.
              </div>
            ) : (
              scheduled.map((item) => (
                <div key={item.id} className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">{item.title}</h4>
                    <span className="shrink-0 text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded">Scheduled</span>
                  </div>
                  <p className="text-xs text-slate-550 dark:text-slate-400">
                    Candidate: <span className="font-semibold text-slate-700 dark:text-slate-350">{item.candidate_name}</span>
                  </p>
                  <p className="text-xs text-slate-500 font-mono font-medium flex items-center gap-1">
                    <Clock size={12} />
                    {new Date(item.scheduled_time).toLocaleString()}
                  </p>
                  {item.meeting_link && (
                    <a 
                      href={item.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex mt-2 text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-750 dark:text-slate-300 font-bold px-3 py-1.5 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
                    >
                      Join Meeting Room
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRInterviews;
