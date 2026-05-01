import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  UserCheck, 
  Activity,
  ArrowRight,
  ShieldCheck,
  UserPlus,
  X,
  Mail,
  User as UserIcon,
  Shield
} from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { Agent } from '../types';

export const TeamManagement: React.FC = () => {
  const { leads: allLeads, agents, addAgent } = useLeads();
  const { user } = useAuth();
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [newAgent, setNewAgent] = useState<Omit<Agent, 'id' | 'createdAt'>>({
    name: '',
    email: '',
    role: 'Counselor',
    status: 'Active'
  });

  const handleOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    addAgent(newAgent);
    setShowOnboardModal(false);
    setNewAgent({ name: '', email: '', role: 'Counselor', status: 'Active' });
  };
  
  const teamStats = agents.map(agent => {
    const agentLeads = allLeads.filter(l => l.counselorName === agent.name);
    const activeLeads = agentLeads.filter(l => l.status !== 'Won' && l.status !== 'Not Interested').length;
    const staleLeads = agentLeads.filter(l => {
      const lastFollowUp = l.lastFollowUpDate ? new Date(l.lastFollowUpDate) : new Date(l.createdAt);
      const diffDays = Math.ceil((new Date().getTime() - lastFollowUp.getTime()) / (1000 * 3600 * 24));
      return diffDays > 3 && l.status !== 'Won' && l.status !== 'Not Interested';
    }).length;

    return {
      ...agent,
      totalLeads: agentLeads.length,
      activeLeads,
      staleLeads,
      wonLeads: agentLeads.filter(l => l.status === 'Won').length,
      conversionRate: Math.round((agentLeads.filter(l => l.status === 'Won').length / (agentLeads.length || 1)) * 100)
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Team Performance</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Monitor agent productivity, stale leads, and conversion pipelines.</p>
        </div>
        <button 
          onClick={() => setShowOnboardModal(true)}
          className="px-6 py-3 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200 text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          Onboard Agent
        </button>
      </div>

      {/* Onboarding Modal */}
      {showOnboardModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setShowOnboardModal(false)} />
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg relative z-10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-600 rounded-2xl text-white">
                  <UserPlus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Onboard New Agent</h3>
              </div>
              <button 
                onClick={() => setShowOnboardModal(false)}
                className="p-2 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <form onSubmit={handleOnboard} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    required
                    type="text"
                    value={newAgent.name}
                    onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                    placeholder="Enter counselor name"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-medium outline-none ring-2 ring-transparent focus:ring-indigo-100 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    required
                    type="email"
                    value={newAgent.email}
                    onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
                    placeholder="agent@shriihari.com"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-medium outline-none ring-2 ring-transparent focus:ring-indigo-100 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Role</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                      value={newAgent.role}
                      onChange={(e) => setNewAgent({ ...newAgent, role: e.target.value as any })}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-medium outline-none ring-2 ring-transparent focus:ring-indigo-100 transition-all appearance-none"
                    >
                      <option value="Counselor">Counselor</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Status</label>
                  <select 
                    value={newAgent.status}
                    onChange={(e) => setNewAgent({ ...newAgent, status: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-medium outline-none ring-2 ring-transparent focus:ring-indigo-100 transition-all appearance-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowOnboardModal(false)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all"
                >
                  Confirm Onboarding
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-blue-600 p-8 rounded-[2rem] text-white shadow-xl shadow-blue-100">
           <Users className="w-8 h-8 mb-4 opacity-50" />
           <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Total Counselors</p>
           <h3 className="text-3xl font-black mt-1">{agents.length}</h3>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
           <Activity className="w-8 h-8 mb-4 text-emerald-500" />
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Team Conversion</p>
           <h3 className="text-3xl font-black mt-1 text-slate-900">
             {Math.round(teamStats.reduce((acc, curr) => acc + curr.conversionRate, 0) / (teamStats.length || 1))}%
           </h3>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <ShieldCheck className="w-6 h-6 text-indigo-600" />
              <h3 className="font-black text-slate-900 uppercase tracking-tight">Agent Activity Audit</h3>
           </div>
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search agent..."
                className="pl-12 pr-6 py-3 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none ring-2 ring-transparent focus:ring-indigo-100 transition-all w-64"
              />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent Detail</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Leads (Total/Active)</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Stale Leads ({'>'}3 Days)</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Conversion</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {teamStats.map((agent) => (
                <tr key={agent.name} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black uppercase text-xs">
                        {agent.name.substring(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{agent.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Consultant</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-900">{agent.totalLeads}</span>
                      <span className="text-[10px] font-black px-2 py-0.5 bg-blue-50 text-blue-600 rounded-lg uppercase">
                        {agent.activeLeads} Active
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <span className={cn(
                         "text-sm font-bold",
                         agent.staleLeads > 5 ? "text-rose-600" : "text-slate-900"
                       )}>{agent.staleLeads}</span>
                       {agent.staleLeads > 0 && (
                         <div className="flex -space-x-2">
                            {[...Array(Math.min(agent.staleLeads, 3))].map((_, i) => (
                               <div key={i} className="w-2 h-2 rounded-full bg-rose-400 border border-white" />
                            ))}
                         </div>
                       )}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="inline-flex items-center px-3 py-1 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-black">
                      {agent.conversionRate}%
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
