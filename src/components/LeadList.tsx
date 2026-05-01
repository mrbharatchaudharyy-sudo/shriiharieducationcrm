import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal, 
  Mail, 
  Phone, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Users,
  Upload,
  AlertCircle
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { STATUS_COLORS, STATUS_OPTIONS, LeadStatus, VISA_TYPES, LEAD_SOURCES, QUALIFICATIONS, COUNTRIES } from '../types';
import { cn } from '../lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { BulkUploadModal } from './BulkUploadModal';
import { useAuth } from '../context/AuthContext';

export const LeadList: React.FC = () => {
  const { leads, addLead, bulkAddLeads } = useLeads();
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [destinationFilter, setDestinationFilter] = useState<string>('All');
  const [agentFilter, setAgentFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'next_followup'>('newest');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredLeads = leads.filter(lead => {
    // RBAC: Check if user can see all leads
    if (!can('view_all_leads') && lead.counselorName !== user.name) {
      return false;
    }

    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      lead.name.toLowerCase().includes(term) || 
      lead.email.toLowerCase().includes(term) ||
      lead.phone.toLowerCase().includes(term) ||
      lead.city.toLowerCase().includes(term) ||
      lead.destination.toLowerCase().includes(term);
    
    const matchesStatus = statusFilter === 'All' || lead.status === statusFilter;
    const matchesSource = sourceFilter === 'All' || lead.leadSource === sourceFilter;
    const matchesDestination = destinationFilter === 'All' || lead.destination === destinationFilter;
    const matchesAgent = agentFilter === 'All' || lead.counselorName === agentFilter;
    
    return matchesSearch && matchesStatus && matchesSource && matchesDestination && matchesAgent;
  }).sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'next_followup') {
      if (!a.nextFollowUpDate) return 1;
      if (!b.nextFollowUpDate) return -1;
      return new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime();
    }
    return 0;
  });

  const agents = Array.from(new Set(leads.map(l => l.counselorName)));
  const destinations = Array.from(new Set(leads.map(l => l.destination)));
  const sources = Array.from(new Set(leads.map(l => l.leadSource).filter(Boolean)));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Lead Management</h2>
          <p className="text-slate-500 text-sm mt-1">Found {filteredLeads.length} total leads matching your criteria.</p>
        </div>
        <div className="flex items-center gap-3">
          {can('bulk_upload') && (
            <button 
              onClick={() => setShowBulkUpload(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold shadow-sm hover:bg-slate-50 transition-all"
            >
              <Upload className="w-4 h-4" />
              Bulk Upload
            </button>
          )}
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-5 h-5" />
            Add New Lead
          </button>
        </div>
      </div>

      <BulkUploadModal 
        isOpen={showBulkUpload} 
        onClose={() => setShowBulkUpload(false)}
        onUpload={(newLeads) => {
          bulkAddLeads(newLeads);
        }}
        existingLeads={leads}
      />

      {showAddForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl p-10 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Add New Lead</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Fill in the candidate details below</p>
                </div>
                <button onClick={() => { setShowAddForm(false); setError(null); }} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                  <Plus className="w-6 h-6 rotate-45 text-slate-400" />
                </button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in slide-in-from-top-2">
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-sm font-bold">{error}</span>
                </div>
              )}

              <form onSubmit={(e) => {
                e.preventDefault();
                setError(null);
                const formData = new FormData(e.currentTarget);
                const email = formData.get('email') as string;
                const phone = formData.get('phone') as string;

                // DUPLICATE CHECK
                const isDuplicate = leads.some(l => l.email === email || l.phone === phone);
                if (isDuplicate) {
                  setError('A candidate with this email or phone already exists.');
                  return;
                }

                addLead({
                  name: formData.get('name') as string,
                  email,
                  phone,
                  alternatePhone: formData.get('alternatePhone') as string,
                  country: formData.get('country') as string,
                  city: formData.get('city') as string,
                  destination: formData.get('destination') as string,
                  visaType: formData.get('visaType') as any,
                  leadSource: formData.get('leadSource') as any,
                  qualification: formData.get('qualification') as any,
                  englishTestScore: formData.get('englishTestScore') as string,
                  course: formData.get('course') as string,
                  neetScore: Number(formData.get('neetScore')),
                  budget: formData.get('budget') as string,
                  status: 'New Lead',
                  notes: formData.get('notes') as string || '',
                  score: 50,
                  counselorName: formData.get('counselorName') as string || 'Unassigned'
                });
                setShowAddForm(false);
              }} className="space-y-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Full Name *</label>
                      <input name="name" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Email Address *</label>
                      <input name="email" type="email" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Phone Number *</label>
                      <input name="phone" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Alternate Number</label>
                      <input name="alternatePhone" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Qualification</label>
                      <select name="qualification" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium">
                        <option value="">Select Qualification</option>
                        {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">English Test Score</label>
                      <input name="englishTestScore" placeholder="IELTS/PTE" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">City</label>
                      <input name="city" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Home Country</label>
                      <input name="country" defaultValue="India" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Country of Interest</label>
                      <select name="destination" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium">
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                        <option value="UK">UK</option>
                        <option value="Australia">Australia</option>
                        <option value="Germany">Germany</option>
                        <option value="USA">USA</option>
                        <option value="Canada">Canada</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Course / Program</label>
                      <input name="course" defaultValue="MBBS" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Visa Type</label>
                      <select name="visaType" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium">
                        {VISA_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Lead Source</label>
                      <select name="leadSource" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium">
                        {LEAD_SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">NEET Score (optional)</label>
                      <input name="neetScore" type="number" className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Assigned Agent *</label>
                      <input name="counselorName" required className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium" placeholder="Agent Name" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Initial Notes / Remarks</label>
                      <textarea name="notes" rows={2} className="w-full bg-slate-50 border border-transparent rounded-xl p-3 text-sm focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all font-medium resize-none" placeholder="Initial observations..." />
                  </div>
                </div>
                <div className="pt-6 flex gap-4">
                   <button type="button" onClick={() => { setShowAddForm(false); setError(null); }} className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                   <button type="submit" className="flex-1 py-3.5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">Create Lead</button>
                </div>
              </form>
           </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
        <div className="p-8 bg-white border-b border-slate-50 space-y-6">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
                  <Users className="w-6 h-6 text-white" />
               </div>
               <div>
                  <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Student Directory</h2>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{filteredLeads.length} Candidates Enrolled</p>
               </div>
            </div>
            
            <div className="relative w-full md:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-indigo-600 transition-colors" />
              <input 
                type="text" 
                placeholder="Search by name, email, phone..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-transparent rounded-2xl text-sm focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100 outline-none transition-all font-medium"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
             <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="bg-slate-50 border border-transparent rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100"
                >
                  <option value="All">All Stages</option>
                  {STATUS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
             </div>
             
             <select 
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="bg-slate-50 border border-transparent rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100"
            >
              <option value="All">All Sources</option>
              {sources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select 
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              className="bg-slate-50 border border-transparent rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100"
            >
              <option value="All">All Countries</option>
              {destinations.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            {can('view_all_leads') && (
              <select 
                value={agentFilter}
                onChange={(e) => setAgentFilter(e.target.value)}
                className="bg-slate-50 border border-transparent rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100"
              >
                <option value="All">All Agents</option>
                {agents.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            )}

            <div className="w-px h-6 bg-slate-100 mx-2" />

            <div className="flex items-center gap-2">
               <TrendingUp className="w-4 h-4 text-slate-400" />
               <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 border border-transparent rounded-2xl px-5 py-3 text-[10px] font-black uppercase tracking-widest outline-none transition-all focus:ring-4 focus:ring-indigo-100 focus:bg-white focus:border-indigo-100"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Alphabetical</option>
                <option value="next_followup">By Callback Date</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Student Name</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Destination</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight text-center">Score</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.map((lead) => (
                <tr 
                  key={lead.id} 
                  onClick={() => navigate(`/leads/${lead.id}`)}
                  className="group hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-black text-xs">
                        {lead.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-1">
                          {lead.name}
                          <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-1 group-hover:translate-x-0" />
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                          <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-300" /> {lead.email}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="text-[11px] font-bold text-slate-700">{lead.destination}</div>
                    <div className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{lead.course}</div>
                  </td>
                  <td className="px-6 py-3">
                    <span className={cn(
                      "inline-flex items-center rounded-lg px-2 py-0.5 text-[9px] font-black uppercase tracking-wider border",
                      STATUS_COLORS[lead.status]
                    )}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <div className="flex flex-col items-center">
                      <div className="text-[10px] font-black text-slate-900">{lead.score}%</div>
                      <div className="w-12 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            lead.score && lead.score > 80 ? "bg-green-500" : lead.score && lead.score > 50 ? "bg-yellow-500" : "bg-red-500"
                          )}
                          style={{ width: `${lead.score}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                       <Link 
                          to={`/leads/${lead.id}`} 
                          className="p-1.5 text-slate-300 hover:text-blue-600 hover:bg-white rounded-lg transition-all border border-transparent hover:border-blue-100"
                        >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button className="p-1.5 text-slate-300 hover:text-slate-900 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-100">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                    No leads found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
