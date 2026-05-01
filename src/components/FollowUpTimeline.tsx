import React, { useState } from 'react';
import { FollowUp } from '../types';
import { 
  Phone, 
  Mail, 
  Users, 
  FileCheck, 
  Plus, 
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface FollowUpTimelineProps {
  followUps: FollowUp[];
  onAddFollowUp: (followup: Omit<FollowUp, 'id' | 'createdAt'>) => void;
  onUpdateStatus: (id: string, status: FollowUp['status']) => void;
}

export const FollowUpTimeline: React.FC<FollowUpTimelineProps> = ({ 
  followUps = [], 
  onAddFollowUp,
  onUpdateStatus
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newFollowUp, setNewFollowUp] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '',
    type: 'Call' as FollowUp['type'],
    notes: '',
    status: 'Pending' as FollowUp['status']
  });

  const getIcon = (type: FollowUp['type']) => {
    switch (type) {
      case 'Call': return Phone;
      case 'Email': return Mail;
      case 'Meeting': return Users;
      case 'Document Task': return FileCheck;
      default: return Phone;
    }
  };

  const getStatusColor = (status: FollowUp['status']) => {
    switch (status) {
      case 'Completed': return 'text-emerald-500 bg-emerald-50 border-emerald-100';
      case 'Pending': return 'text-blue-500 bg-blue-50 border-blue-100';
      case 'Missed': return 'text-rose-500 bg-rose-50 border-rose-100';
    }
  };

  const sortedFollowUps = [...followUps].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddFollowUp(newFollowUp);
    setIsAdding(false);
    setNewFollowUp({
      date: new Date().toISOString().split('T')[0],
      time: '',
      type: 'Call',
      notes: '',
      status: 'Pending'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Follow-ups</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100"
        >
          <Plus className="w-4 h-4" />
          Schedule
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-6"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Type</label>
                  <select 
                    value={newFollowUp.type}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, type: e.target.value as any })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium"
                  >
                    <option value="Call">Call</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Document Task">Document Task</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Call Outcome (if call)</label>
                  <select 
                    disabled={newFollowUp.type !== 'Call'}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: e.target.value + ': ' + newFollowUp.notes })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium disabled:opacity-50"
                  >
                    <option value="">Select Outcome</option>
                    <option value="Connected">Connected</option>
                    <option value="No Answer">No Answer</option>
                    <option value="Busy">Busy</option>
                    <option value="Interested">Interested</option>
                    <option value="Not Interested">Not Interested</option>
                    <option value="Future Callback">In Future</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Schedule Date</label>
                  <input 
                    type="date"
                    value={newFollowUp.date}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Schedule Time</label>
                  <input 
                    type="time"
                    value={newFollowUp.time}
                    onChange={(e) => setNewFollowUp({ ...newFollowUp, time: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium"
                  />
                </div>
                {newFollowUp.type === 'Meeting' && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Meeting Mode</label>
                    <select 
                      onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: `Mode: ${e.target.value}. ` + newFollowUp.notes })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium"
                    >
                      <option value="In-Person">In-Person</option>
                      <option value="Virtual">Virtual (Zoom/Meet)</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Notes</label>
                <textarea 
                  value={newFollowUp.notes}
                  onChange={(e) => setNewFollowUp({ ...newFollowUp, notes: e.target.value })}
                  placeholder="What needs to be discussed?"
                  rows={2}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-medium resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-indigo-100"
                >
                  Confirm Schedule
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative space-y-4">
        {/* Vertical Line */}
        <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-100" />

        {sortedFollowUps.length === 0 ? (
          <div className="py-12 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
            <Clock className="w-10 h-10 text-slate-300 mb-4" />
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">No follow-ups scheduled</p>
          </div>
        ) : (
          sortedFollowUps.map((item, idx) => {
            const Icon = getIcon(item.type);
            const isToday = new Date(item.date).toDateString() === new Date().toDateString();
            
            return (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="relative pl-14 group"
              >
                {/* Dot */}
                <div className={cn(
                  "absolute left-[18px] top-4 w-3.5 h-3.5 rounded-full border-4 border-white shadow-sm z-10",
                  item.status === 'Completed' ? 'bg-emerald-500' : 
                  item.status === 'Missed' ? 'bg-rose-500' : 'bg-blue-500'
                )} />

                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group-hover:border-indigo-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "p-3 rounded-xl",
                        item.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 
                        item.status === 'Missed' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                      )}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{item.type}</h4>
                          {isToday && (
                            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[8px] font-black uppercase rounded">Today</span>
                          )}
                        </div>
                        <p className="text-slate-500 text-sm font-medium">{item.notes}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
                       <div className="flex items-center gap-1.5 text-slate-400">
                         <Calendar className="w-3.5 h-3.5" />
                         <span className="text-[10px] font-black uppercase tracking-widest">
                           {new Date(item.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                         </span>
                         {item.time && (
                           <>
                             <span className="text-slate-200 mx-1">|</span>
                             <Clock className="w-3.5 h-3.5" />
                             <span className="text-[10px] font-black uppercase tracking-widest">
                               {item.time}
                             </span>
                           </>
                         )}
                       </div>

                       <div className="flex items-center gap-2">
                         {item.status === 'Pending' ? (
                           <div className="flex items-center gap-1">
                             <button 
                               onClick={() => onUpdateStatus(item.id, 'Completed')}
                               className="p-1.5 text-slate-400 hover:text-emerald-500 transition-colors"
                             >
                               <CheckCircle2 className="w-5 h-5" />
                             </button>
                             <button 
                               onClick={() => onUpdateStatus(item.id, 'Missed')}
                               className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                             >
                               <AlertCircle className="w-5 h-5" />
                             </button>
                           </div>
                         ) : (
                           <span className={cn(
                             "px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border",
                             getStatusColor(item.status)
                           )}>
                             {item.status}
                           </span>
                         )}
                       </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
