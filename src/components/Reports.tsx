import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { 
  FileDown, 
  Filter, 
  TrendingUp, 
  Users, 
  MapPin, 
  Award,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { cn } from '../lib/utils';
import { STATUS_OPTIONS } from '../types';

const PIE_COLORS = ['#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#f43f5e'];

export const Reports: React.FC = () => {
  const { leads, agents } = useLeads();

  const sourceData = Array.from(new Set(leads.map(l => l.leadSource || 'Walk-in'))).map(source => ({
    name: source,
    value: leads.filter(l => (l.leadSource || 'Walk-in') === source).length,
    won: leads.filter(l => (l.leadSource || 'Walk-in') === source && l.status === 'Won').length
  }));

  const destinationData = Array.from(new Set(leads.map(l => l.destination))).map(dest => ({
    name: dest || 'Unknown',
    value: leads.filter(l => l.destination === dest).length
  })).sort((a, b) => b.value - a.value);

  const agentPerformance = agents.map(agent => {
    const agentLeads = leads.filter(l => l.counselorName === agent.name);
    const wonLeads = agentLeads.filter(l => l.status === 'Won').length;
    return {
      name: agent.name,
      leads: agentLeads.length,
      won: wonLeads,
      conversion: Math.round((wonLeads / (agentLeads.length || 1)) * 100)
    };
  }).sort((a, b) => b.conversion - a.conversion);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Intelligence & Reports</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Advanced analytics for conversion optimization and team auditing.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs font-black uppercase tracking-widest text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-all">
            <Filter className="w-4 h-4" />
            Filter Period
          </button>
          <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200 text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all">
            <FileDown className="w-4 h-4" />
            Export data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
           <div className="p-4 bg-emerald-50 rounded-2xl">
              <Award className="w-6 h-6 text-emerald-600" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Global Conversion Rate</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                {Math.round((leads.filter(l => l.status === 'Won').length / (leads.length || 1)) * 100)}%
              </h3>
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
           <div className="p-4 bg-blue-50 rounded-2xl">
              <Users className="w-6 h-6 text-blue-600" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Active Admissions</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                {leads.filter(l => STATUS_OPTIONS.indexOf(l.status) > 3).length}
              </h3>
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-6">
           <div className="p-4 bg-indigo-50 rounded-2xl">
              <TrendingUp className="w-6 h-6 text-indigo-600" />
           </div>
           <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Net Growth (MoM)</p>
              <h3 className="text-2xl font-black text-slate-900 mt-2">+24.5%</h3>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100/50">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Channel Conversion Performance</h3>
           </div>
           <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={sourceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} />
                    <Legend iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 900, textTransform: 'uppercase'}} />
                    <Bar dataKey="value" name="Total Leads" fill="#cbd5e1" radius={[10, 10, 0, 0]} />
                    <Bar dataKey="won" name="Converted" fill="#3b82f6" radius={[10, 10, 0, 0]} />
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100/50">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Top Destinations Breakdown</h3>
           </div>
           <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                       data={destinationData}
                       innerRadius={80}
                       outerRadius={110}
                       paddingAngle={5}
                       dataKey="value"
                    >
                       {destinationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                       ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" wrapperStyle={{fontSize: '10px', fontWeight: 900, textTransform: 'uppercase'}} />
                 </PieChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/40 border border-slate-100/50">
           <div className="flex items-center justify-between mb-10">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Agent Conversion Audit (Leaderboard)</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {agentPerformance.map((agent, i) => (
                 <div key={agent.name} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-blue-200 transition-all">
                    <div className="flex items-center justify-between mb-4">
                       <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-[10px] font-black text-slate-400">
                          #{i+1}
                       </div>
                       <div className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-lg">
                          {agent.conversion}% Conv.
                       </div>
                    </div>
                    <p className="text-sm font-black text-slate-900 truncate">{agent.name}</p>
                    <div className="mt-4 flex items-center justify-between">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{agent.leads} Leads</span>
                       <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{agent.won} Won</span>
                    </div>
                    <div className="mt-4 h-1 w-full bg-slate-200 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-600 rounded-full" style={{ width: `${agent.conversion}%` }} />
                    </div>
                 </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};
