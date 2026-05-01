import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Edit3, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Send, 
  Save, 
  ChevronDown, 
  TrendingUp, 
  History,
  Lock,
  PhoneIncoming,
  Video,
  CalendarDays,
  ArrowRight
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS, STATUS_OPTIONS, LeadStatus, FollowUp, VISA_TYPES, LEAD_SOURCES, QUALIFICATIONS, COUNTRIES } from '../types';
import { cn } from '../lib/utils';
import { getLeadInsights } from '../lib/gemini';
import { FollowUpTimeline } from './FollowUpTimeline';

export const LeadDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getLead, updateLead, deleteLead, addFollowUp } = useLeads();
  const { user, can } = useAuth();
  const [lead, setLead] = useState(getLead(id || ''));
  const [isEditing, setIsEditing] = useState(false);
  const [insights, setInsights] = useState<{ summary: string; score: number; suggestions: string[] } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'timeline' | 'details' | 'meetings'>('timeline');
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'err' } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (id) {
      const found = getLead(id);
      if (!found) navigate('/leads');
      else {
        // RBAC: Check visibility
        if (!can('view_all_leads') && found.counselorName !== user.name) {
          navigate('/leads');
        } else {
          setLead(found);
        }
      }
    }
  }, [id, getLead, navigate, can, user.name]);

  if (!lead) return null;

  const handleStatusChange = (newStatus: LeadStatus) => {
    // RBAC: Reopen check
    if (lead.status === 'Not Interested' && !can('reopen_leads')) {
      alert('Only Managers and Admins can reopen leads marked as Not Interested.');
      return;
    }
    updateLead(lead.id, { status: newStatus });
  };

  const handleUpdateFollowUpStatus = (followUpId: string, status: FollowUp['status']) => {
    const updatedFollowUps = (lead.followUps || []).map(f => 
      f.id === followUpId ? { ...f, status } : f
    );
    
    // Recalculate system dates if status changed to Completed
    let lastFollowUpDate = lead.lastFollowUpDate;
    let nextFollowUpDate = lead.nextFollowUpDate;

    if (status === 'Completed') {
       const completed = updatedFollowUps.filter(f => f.status === 'Completed').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
       if (completed.length > 0) lastFollowUpDate = completed[0].date;
    }
    
    // Always refresh next followup from pending ones
    const pending = updatedFollowUps.filter(f => f.status === 'Pending').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    nextFollowUpDate = pending.length > 0 ? pending[0].date : undefined;

    updateLead(lead.id, { 
      followUps: updatedFollowUps,
      lastFollowUpDate,
      nextFollowUpDate
    });
  };

  const generateInsights = async () => {
    setIsGenerating(true);
    const result = await getLeadInsights(lead);
    setInsights(result);
    setIsGenerating(false);
    
    // Update lead score if Gemini provides a better one
    if (result.score) {
      updateLead(lead.id, { score: result.score });
    }
  };

  const handleQuickAction = async (action: string) => {
    switch(action) {
      case 'welcome_kit':
        addFollowUp(lead.id, {
          date: new Date().toISOString().split('T')[0],
          type: 'Document Task',
          status: 'Completed',
          notes: 'Welcome Kit (Course Brochure, University List) sent via Email/WhatsApp.'
        });
        setNotification({ message: 'Welcome kit task logged successfully', type: 'success' });
        break;
      
      case 'schedule_interview':
        addFollowUp(lead.id, {
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
          type: 'Meeting',
          status: 'Pending',
          notes: 'Admission Interview / Counseling Session'
        });
        setNotification({ message: 'Interview scheduled for tomorrow', type: 'success' });
        break;
      
      case 'portal_push':
        updateLead(lead.id, { status: 'Applied' });
        addFollowUp(lead.id, {
          date: new Date().toISOString().split('T')[0],
          type: 'Document Task',
          status: 'Completed',
          notes: 'Profile pushed to University Application Portal.'
        });
        setNotification({ message: 'Lead pushed to University Portal successfully!', type: 'success' });
        break;
    }
  };

  const statusIndex = STATUS_OPTIONS.indexOf(lead.status);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Notification Toast */}
      {notification && (
        <div className={cn(
          "fixed top-8 right-8 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right-10 duration-300",
          notification.type === 'success' ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
        )}>
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-black uppercase tracking-widest">{notification.message}</p>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link to="/leads" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </Link>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <button 
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          ) : (
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 shadow-sm hover:bg-slate-50 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </button>
          )}
          {can('delete_leads') && (
            <button 
              onClick={() => {
                if(confirm('Are you sure you want to delete this lead?')) {
                  deleteLead(lead.id);
                  navigate('/leads');
                }
              }}
              className="flex items-center gap-2 px-4 py-2 border border-rose-100 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const updates: any = {};
            formData.forEach((value, key) => {
              if (value) updates[key] = key === 'neetScore' ? Number(value) : value;
            });
            updateLead(lead.id, updates);
            setIsEditing(false);
          }}
          className="bg-white rounded-2xl p-8 shadow-xl border border-slate-100 space-y-8"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
             <h2 className="text-xl font-black text-slate-900 uppercase">Edit Candidate Profile</h2>
             <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
                <Save className="w-4 h-4" />
                Save Changes
             </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-6">
              <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest border-l-4 border-blue-600 pl-3">Basic Information</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                  <input name="name" defaultValue={lead.name} required className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Address</label>
                  <input name="email" type="email" defaultValue={lead.email} required className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone Number</label>
                    <input name="phone" defaultValue={lead.phone} required className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                  </div>
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Alt Phone</label>
                    <input name="alternatePhone" defaultValue={lead.alternatePhone} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">City</label>
                    <input name="city" defaultValue={lead.city} required className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                  </div>
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Country</label>
                    <input name="country" defaultValue={lead.country} required className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest border-l-4 border-indigo-600 pl-3">Education & Course</h3>
              <div className="space-y-4">
                 <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Qualification</label>
                  <select name="qualification" defaultValue={lead.qualification} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all">
                    <option value="">Select</option>
                    {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>
                 <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">English Test Score (IELTS/PTE)</label>
                  <input name="englishTestScore" defaultValue={lead.englishTestScore} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Country of Interest</label>
                    <select name="destination" defaultValue={lead.destination} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none">
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      <option value="UK">UK</option>
                      <option value="Australia">Australia</option>
                      <option value="Germany">Germany</option>
                      <option value="USA">USA</option>
                      <option value="Canada">Canada</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Course / Program</label>
                    <input name="course" defaultValue={lead.course} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm ring-blue-100 focus:ring-2 outline-none" />
                  </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-xs font-black text-emerald-600 uppercase tracking-widest border-l-4 border-emerald-600 pl-3">Application Context</h3>
              <div className="space-y-4">
                 <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visa Type</label>
                  <select name="visaType" defaultValue={lead.visaType} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none">
                    <option value="">Select</option>
                    {VISA_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lead Source</label>
                  <select name="leadSource" defaultValue={lead.leadSource} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm outline-none">
                    <option value="">Select</option>
                    {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Agent</label>
                  <input 
                    name="counselorName" 
                    defaultValue={lead.counselorName} 
                    readOnly={!can('assign_leads')}
                    className={cn(
                      "w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all",
                      !can('assign_leads') && "opacity-60 cursor-not-allowed"
                    )} 
                  />
                  {!can('assign_leads') && (
                    <p className="text-[9px] text-slate-400 mt-1 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Managed by Administrator
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget Room</label>
                  <input name="budget" defaultValue={lead.budget} className="w-full bg-slate-50 border-none rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-50 outline-none transition-all" />
                </div>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 relative overflow-hidden">
             {/* Background Decoration */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-1 opacity-50" />
            
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="w-24 h-24 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-4xl font-black shadow-xl shadow-blue-200">
                {lead.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-black text-slate-900 leading-tight">{lead.name}</h1>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest border shadow-sm",
                    STATUS_COLORS[lead.status]
                  )}>
                    {lead.status}
                  </span>
                </div>
                <p className="text-slate-500 font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> {lead.country} Applicant
                </p>
                <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {lead.email}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-4 h-4 text-slate-400" />
                    {lead.phone} {lead.alternatePhone && <span className="text-slate-300 ml-1">/ {lead.alternatePhone}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 mt-2 pt-2 border-slate-100">
                   <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <Calendar className="w-3.5 h-3.5" />
                     Added: {new Date(lead.createdAt).toLocaleDateString()}
                   </div>
                   {lead.lastFollowUpDate && (
                     <div className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                       <History className="w-3.5 h-3.5" />
                       Last Contact: {new Date(lead.lastFollowUpDate).toLocaleDateString()}
                     </div>
                   )}
                   {lead.nextFollowUpDate && (
                     <div className="flex items-center gap-2 text-[10px] font-black text-rose-500 uppercase tracking-widest">
                       <Clock className="w-3.5 h-3.5" />
                       Next Call: {new Date(lead.nextFollowUpDate).toLocaleDateString()}
                     </div>
                   )}
                </div>
              </div>
            </div>

            {/* Pipeline Progress */}
            <div className="mt-12 space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span>Application Pipeline</span>
                <span>{Math.round((statusIndex / (STATUS_OPTIONS.length - 1)) * 100)}% Complete</span>
              </div>
              <div className="flex items-center gap-1">
                {STATUS_OPTIONS.map((status, idx) => (
                  <div 
                    key={status}
                    className={cn(
                      "flex-1 h-3 rounded-full transition-all duration-300",
                      idx <= statusIndex ? "bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]" : "bg-slate-100"
                    )}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-7 gap-1">
                 {STATUS_OPTIONS.map((status, idx) => (
                  <button 
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={cn(
                      "text-[9px] font-black uppercase tracking-tighter py-1 rounded-md transition-all truncate",
                      idx === statusIndex ? "text-blue-700 bg-blue-50" : "text-slate-400 hover:bg-slate-50"
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Candidate Profile
              </h3>
              <dl className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Country of Interest</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.destination || 'Not chosen'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Visa Type</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.visaType || 'N/A'}</dd>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Qualification</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.qualification || 'N/A'}</dd>
                  </div>
                   <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">English Test</dt>
                    <dd className="text-sm font-bold text-blue-600 mt-0.5">{lead.englishTestScore || 'Not given'}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Course / Program</dt>
                  <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.course}</dd>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Assigned Agent</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.counselorName}</dd>
                  </div>
                   <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Location</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.city}</dd>
                  </div>
                </div>
                 <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                   <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Lead Source</dt>
                    <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.leadSource || 'Walk-in'}</dd>
                  </div>
                   <div>
                    <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">NEET Score</dt>
                    <dd className="text-sm font-bold text-blue-600 mt-0.5">{lead.neetScore || 'N/A'}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                Financial Info
              </h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Budget Range</dt>
                  <dd className="text-sm font-bold text-slate-900 mt-0.5">{lead.budget || 'Not specified'}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Funding Source</dt>
                  <dd className="text-sm font-bold text-slate-900 mt-0.5">Self + Education Loan</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-900 mb-4">Internal Counselor Notes</h3>
            <textarea 
              value={lead.notes}
              onChange={(e) => updateLead(lead.id, { notes: e.target.value })}
              className="w-full h-32 bg-slate-50 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-all"
              placeholder="Record conversations, student preferences, and next steps..."
            />
            <div className="flex justify-end mt-2">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 uppercase font-bold">
                <Clock className="w-3 h-3" /> Last updated: {new Date(lead.updatedAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <FollowUpTimeline 
              followUps={lead.followUps || []}
              onAddFollowUp={(f) => addFollowUp(lead.id, f)}
              onUpdateStatus={handleUpdateFollowUpStatus}
            />
          </div>
        </div>

        {/* AI Insights & Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 shadow-xl text-white relative overflow-hidden group">
            {/* AI Pattern Background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 blur-3xl animate-pulse" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500 blur-3xl animate-pulse delay-1000" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-black text-sm uppercase tracking-widest">AI Agent Insights</h3>
                </div>
                {isGenerating ? (
                   <div className="text-blue-400 animate-spin">
                    <Sparkles className="w-4 h-4" />
                   </div>
                ) : (
                  <button 
                    onClick={generateInsights}
                    className="text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-white transition-colors"
                  >
                    Refresh
                  </button>
                )}
              </div>

              {!insights && !isGenerating && (
                 <div className="py-6 text-center">
                    <p className="text-slate-400 text-sm mb-4">Get AI-powered analysis of this student's profile.</p>
                    <button 
                      onClick={generateInsights}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <Sparkles className="w-4 h-4" />
                      Analyze Profile
                    </button>
                 </div>
              )}

              {isGenerating && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-slate-400 text-xs animate-pulse font-black uppercase tracking-[0.2em]">Processing Lead Data...</p>
                </div>
              )}

              {insights && (
                <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Conversion Chance</p>
                      <h4 className="text-4xl font-black text-white mt-1">{insights.score}%</h4>
                    </div>
                    <div className="w-16 h-16 rounded-full border-4 border-blue-600 flex items-center justify-center">
                       <TrendingUp className="w-8 h-8 text-blue-500" />
                    </div>
                  </div>

                  <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{insights.summary}"
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Action Suggestions</p>
                    {insights.suggestions.map((suggestion, i) => (
                      <div key={i} className="flex gap-3 text-xs text-slate-200">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        {suggestion}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
             <div className="grid grid-cols-1 gap-2">
                <button 
                  onClick={() => handleQuickAction('welcome_kit')}
                  className="flex items-center gap-3 w-full px-4 py-3 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-blue-50 hover:text-blue-700 transition-all active:scale-[0.98]"
                >
                   <Mail className="w-4 h-4" />
                   Send Welcome Kit
                </button>
                <button 
                  onClick={() => handleQuickAction('schedule_interview')}
                  className="flex items-center gap-3 w-full px-4 py-3 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-blue-50 hover:text-blue-700 transition-all active:scale-[0.98]"
                >
                   <Calendar className="w-4 h-4" />
                   Schedule Interview
                </button>
                <button 
                  onClick={() => handleQuickAction('portal_push')}
                  className="flex items-center gap-3 w-full px-4 py-3 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold hover:bg-blue-50 hover:text-blue-700 transition-all active:scale-[0.98]"
                >
                   <Send className="w-4 h-4" />
                   Push to University portal
                </button>
             </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
};
