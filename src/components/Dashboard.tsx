import React from 'react';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Zap,
  Filter,
  UserCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { LeadStatus, STATUS_OPTIONS, STATUS_COLORS } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const REPORTS_DATA = [
  { name: 'Mon', value: 2400 },
  { name: 'Tue', value: 1398 },
  { name: 'Wed', value: 9800 },
  { name: 'Thu', value: 3908 },
  { name: 'Fri', value: 4800 },
  { name: 'Sat', value: 3800 },
  { name: 'Sun', value: 4300 },
];

const PIE_DATA = [
  { name: 'Social Media', value: 400 },
  { name: 'Website', value: 300 },
  { name: 'Referral', value: 300 },
  { name: 'Walk-in', value: 200 },
];

const PIE_COLORS = ['#3b82f6', '#6366f1', '#10b981', '#f59e0b'];

export const Dashboard: React.FC = () => {
  const { leads: allLeads, agents } = useLeads();
  const { user, can } = useAuth();

  const leads = can('view_team_dashboard') 
    ? allLeads 
    : allLeads.filter(l => l.counselorName === user.name);

  // Reminders logic
  const today = new Date().toISOString().split('T')[0];
  const followupsToday = leads.filter(l => l.nextFollowUpDate === today);
  const overdueFollowups = leads.filter(l => l.nextFollowUpDate && l.nextFollowUpDate < today && l.status !== 'Won' && l.status !== 'Not Interested');
  const inFutureToday = leads.filter(l => l.nextFollowUpDate === today && (l.followUps || []).some(f => f.notes?.toLowerCase().includes('in future')));
  const meetingsToday = leads.filter(l => (l.followUps || []).some(f => f.type === 'Meeting' && f.date === today && f.status === 'Pending'));
  const newUncontacted = leads.filter(l => l.status === 'New Lead' && (!l.followUps || l.followUps.length === 0));

  const statusDistribution = STATUS_OPTIONS.map(status => ({
    name: status,
    value: leads.filter(l => l.status === status).length
  }));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Performance Overview</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium italic">Welcome back, <span className="text-indigo-600 font-bold">{user.name}</span>. Here's your daily roadmap.</p>
        </div>
        <div className="hidden md:block px-4 py-2 bg-blue-50 border border-blue-100 rounded-2xl">
          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none">Global Partner</p>
          <p className="text-xs font-bold text-slate-900 mt-1">Shriihari Education</p>
        </div>
      </div>

      {/* Reminders Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-amber-100/50 rounded-full blur-2xl group-hover:bg-amber-200/50 transition-colors" />
            <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-4">Due Today</h3>
            <div className="flex items-end justify-between relative z-10">
              <span className="text-4xl font-black text-amber-900">{followupsToday.length}</span>
              <div className="p-3 bg-white rounded-2xl shadow-sm shadow-amber-100">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <p className="text-[10px] font-bold text-amber-700 mt-4 uppercase">Leads for callback</p>
          </div>

          <div className={cn(
            "rounded-3xl p-6 relative overflow-hidden group border transition-all duration-500",
            overdueFollowups.length > 0 ? "bg-rose-50 border-rose-100" : "bg-slate-50 border-slate-100"
          )}>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-rose-100/30 rounded-full blur-2xl" />
            <h3 className={cn(
              "text-[10px] font-black uppercase tracking-widest mb-4",
              overdueFollowups.length > 0 ? "text-rose-600" : "text-slate-400"
            )}>Overdue</h3>
            <div className="flex items-end justify-between relative z-10">
              <span className={cn(
                "text-4xl font-black",
                overdueFollowups.length > 0 ? "text-rose-900" : "text-slate-400"
              )}>{overdueFollowups.length}</span>
              <div className="p-3 bg-white rounded-2xl shadow-sm">
                <AlertCircle className={cn(
                  "w-5 h-5",
                  overdueFollowups.length > 0 ? "text-rose-600" : "text-slate-300"
                )} />
              </div>
            </div>
            <p className="text-[10px] font-bold text-rose-700 mt-4 uppercase">Pending missed dates</p>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-100/50 rounded-full blur-2xl" />
            <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-4">Meetings</h3>
            <div className="flex items-end justify-between relative z-10">
              <span className="text-4xl font-black text-indigo-900">{meetingsToday.length}</span>
              <div className="p-3 bg-white rounded-2xl shadow-sm shadow-indigo-100">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
            <p className="text-[10px] font-bold text-indigo-700 mt-4 uppercase">Scheduled for today</p>
          </div>
        </div>

        <div className="bg-slate-900 rounded-3xl p-6 relative overflow-hidden shadow-2xl shadow-slate-200">
          <div className="absolute top-0 right-0 p-4 opacity-20">
            <Zap className="w-12 h-12 text-blue-400" />
          </div>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Quick Stats</h3>
          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium tracking-tight">New Leads</span>
              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-[10px] font-black">{newUncontacted.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium tracking-tight">'In Future' Due</span>
              <span className="px-2 py-1 bg-amber-500/20 text-amber-400 rounded-lg text-[10px] font-black">{inFutureToday.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-50">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-8 border-l-4 border-indigo-600 pl-4">Pipeline Funnel</h3>
            <div className="space-y-6">
              {statusDistribution.map((status) => (
                <div key={status.name} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">{status.name}</span>
                    <span className="text-slate-900">{status.value} / {leads.length}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(status.value / (leads.length || 1)) * 100}%` }}
                      className={cn("h-full rounded-full", STATUS_COLORS[status.name as LeadStatus].split(' ')[1])}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {can('view_team_dashboard') && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-50">
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-6">Agent Ranking</h3>
               <div className="space-y-4">
                  {agents.slice(0, 5).map((agent, i) => {
                    const agentLeads = allLeads.filter(l => l.counselorName === agent.name);
                    const agentWon = agentLeads.filter(l => l.status === 'Won').length;
                    return (
                      <div key={agent.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-[10px] font-bold text-slate-400">
                               #{i+1}
                            </div>
                            <div>
                               <p className="text-xs font-bold text-slate-900">{agent.name}</p>
                               <p className="text-[8px] font-black text-slate-400 uppercase">{agentLeads.length} Total</p>
                            </div>
                         </div>
                         <div className="text-right text-emerald-600 font-black text-xs">
                            {agentWon} Won
                         </div>
                      </div>
                    )
                  })}
               </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 space-y-8">
           <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100/50">
             <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Lead Inflow Trend</h3>
             </div>
             <div className="h-[400px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={REPORTS_DATA}>
                   <defs>
                     <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                       <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                   <Tooltip />
                   <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={4} fill="url(#colorValue)" />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-50">
                 <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-8">Lead Sources</h3>
                 <div className="h-[250px]">
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie data={PIE_DATA} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                         {PIE_DATA.map((_, index) => <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                       </Pie>
                       <Tooltip />
                     </PieChart>
                   </ResponsiveContainer>
                 </div>
              </div>
              <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-50">
                 <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-8">Destination Breakdown</h3>
                 <div className="h-[250px]">
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={PIE_DATA}>
                       <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                       <Bar dataKey="value" fill="#3b82f6" radius={[10, 10, 0, 0]} />
                       <Tooltip />
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
