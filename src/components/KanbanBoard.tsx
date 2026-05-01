import React from 'react';
import { useLeads } from '../context/LeadContext';
import { STATUS_OPTIONS, STATUS_COLORS, Lead } from '../types';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { MoreHorizontal, GripVertical, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const KanbanBoard: React.FC = () => {
  const { leads: allLeads } = useLeads();
  const { user, can } = useAuth();

  const leads = can('view_all_leads') 
    ? allLeads 
    : allLeads.filter(l => l.counselorName === user.name);

  return (
    <div className="h-[calc(100vh-14rem)] flex flex-col space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Admission Pipeline</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Manage student journey from initial lead to confirmed enrollment.</p>
        </div>
        <button className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">
           <Plus className="w-5 h-5" />
           New Applicant
        </button>
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 pr-6 scrollbar-hide p-2">
        {STATUS_OPTIONS.map((status) => {
          const statusLeads = leads.filter(l => l.status === status);
          const colorClass = STATUS_COLORS[status].split(' ')[0]; // bg-color
          const textClass = STATUS_COLORS[status].split(' ')[1]; // text-color
          const borderClass = STATUS_COLORS[status].split(' ')[2]; // border-color
          
          return (
            <div 
              key={status} 
              className="w-full flex flex-col min-h-[400px] bg-white rounded-[1.5rem] shadow-lg shadow-slate-200/30 border border-slate-100 overflow-hidden group/column hover:shadow-xl transition-all duration-500"
            >
              <div className={cn("px-3 py-3 flex items-center justify-between no-shrink border-b-2", colorClass, borderClass)}>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-[10px] uppercase tracking-[0.15em] text-white drop-shadow-sm truncate">{status}</h3>
                  <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-black px-1.5 py-0.5 rounded border border-white/20">
                    {statusLeads.length}
                  </span>
                </div>
                <MoreHorizontal className="w-3 h-3 text-white/70 cursor-pointer hover:text-white transition-colors" />
              </div>

              <div className="flex-1 overflow-y-auto px-2 space-y-2 py-3 scrollbar-hide bg-slate-50/20">
                {statusLeads.map((lead) => (
                  <Link 
                    to={`/leads/${lead.id}`}
                    key={lead.id} 
                    className="block bg-white p-3 rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:shadow-blue-500/5 hover:-translate-y-0.5 transition-all duration-300 group relative overflow-hidden"
                  >
                    <div className={cn("absolute top-0 left-0 w-0.5 h-full", colorClass)} />
                    
                    <div className="flex justify-between items-start mb-2">
                       <h4 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight text-[11px] truncate flex-1 pr-2">{lead.name}</h4>
                       <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-slate-50 rounded border border-slate-100 shrink-0">
                         <span className="text-[6px] font-black text-slate-400 uppercase tracking-tighter">NEET</span>
                         <span className="text-[9px] font-black text-blue-600">{lead.neetScore}</span>
                       </div>
                    </div>
                    
                    <div className="space-y-1.5">
                       <div className="flex flex-col">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.05em] truncate">{lead.destination || 'TBD'}</p>
                          <p className="text-[9px] font-medium text-slate-500 italic truncate">{lead.city}</p>
                       </div>

                       <div className="flex items-center justify-between pt-1.5 border-t border-slate-50">
                          <div className="flex -space-x-1">
                             <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 border border-white flex items-center justify-center text-[6px] font-black text-white shadow-sm">
                                {lead.name.substring(0, 1)}
                             </div>
                             <div className="w-4 h-4 rounded-full bg-slate-100 border border-white flex items-center justify-center text-[6px] font-black text-slate-400 shadow-sm">
                                JS
                             </div>
                          </div>
                       </div>
                    </div>
                  </Link>
                ))}
                
                {statusLeads.length === 0 && (
                  <div className="h-20 border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center gap-1 bg-slate-100/10">
                     <Plus className="w-3 h-3 text-slate-200" />
                     <p className="text-[7px] text-slate-300 font-bold uppercase tracking-widest italic">Drop</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
