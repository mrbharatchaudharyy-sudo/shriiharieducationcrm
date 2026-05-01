import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, User, Menu, Clock, AlertCircle, Calendar, X } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

interface HeaderProps {
  toggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
  const { leads } = useLeads();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Reminders logic
  const today = new Date().toISOString().split('T')[0];
  const overdueFollowups = leads.filter(l => 
    l.nextFollowUpDate && 
    l.nextFollowUpDate < today && 
    l.status !== 'Won' && 
    l.status !== 'Not Interested'
  );
  const meetingsToday = leads.filter(l => 
    (l.followUps || []).some(f => f.type === 'Meeting' && f.date === today && f.status === 'Pending')
  );

  const notifications = [
    ...overdueFollowups.map(l => ({
      id: `overdue-${l.id}`,
      title: 'Overdue Follow-up',
      description: `Task for ${l.name} is past due.`,
      icon: AlertCircle,
      color: 'text-rose-500 bg-rose-50',
      link: `/leads/${l.id}`
    })),
    ...meetingsToday.map(l => ({
      id: `meeting-${l.id}`,
      title: 'Meeting Today',
      description: `Session with ${l.name} scheduled for today.`,
      icon: Calendar,
      color: 'text-indigo-500 bg-indigo-50',
      link: `/leads/${l.id}`
    }))
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'JD';

  return (
    <header className="sticky top-0 z-30 flex h-20 w-full items-center justify-between border-b border-slate-100 bg-white/80 px-4 backdrop-blur-md md:px-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="rounded-xl p-2.5 text-slate-600 hover:bg-slate-50 md:hidden border border-slate-50 transition-all"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        <div className="hidden md:flex flex-col">
           <h2 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] leading-none mb-1">Elite CRM</h2>
           <span className="text-sm font-black text-slate-900 uppercase tracking-tighter">Shriihari Admissions</span>
        </div>

        <div className="hidden items-center gap-3 rounded-2xl bg-slate-100/50 border border-slate-50 px-4 py-2.5 md:flex md:w-[450px] ml-12 transition-all focus-within:ring-2 focus-within:ring-blue-100 focus-within:bg-white focus-within:shadow-lg focus-within:shadow-blue-500/5">
          <Search className="w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Global search students, visa, countries..." 
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400 font-medium"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')}>
              <X className="w-4 h-4 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "relative rounded-xl p-2.5 text-slate-600 hover:bg-slate-50 border border-transparent transition-all",
              showNotifications && "bg-slate-50 border-slate-100"
            )}
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-4 w-[380px] bg-white rounded-[2rem] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
              <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Notifications Center</h3>
                {notifications.length > 0 && (
                  <span className="px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-black rounded-lg">
                    {notifications.length} NEW
                  </span>
                )}
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {notifications.map((n) => (
                      <Link 
                        key={n.id} 
                        to={n.link}
                        onClick={() => setShowNotifications(false)}
                        className="flex items-start gap-4 p-5 hover:bg-slate-50 transition-colors"
                      >
                        <div className={cn("p-3 rounded-2xl shrink-0", n.color)}>
                          <n.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-1 font-medium leading-relaxed">{n.description}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                       <Clock className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">All caught up!</p>
                  </div>
                )}
              </div>
              {notifications.length > 0 && (
                <div className="p-4 bg-slate-50/50 border-t border-slate-100">
                  <button className="w-full py-3 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
                    View All Activity
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="h-8 w-px bg-slate-200 mx-1"></div>
        
        <button className="flex items-center gap-2 rounded-full p-1 pl-1 pr-3 transition-colors hover:bg-slate-100">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-black text-[10px]">
             {initials}
          </div>
          <span className="hidden text-sm font-bold text-slate-700 md:block">{user?.name || 'Guest User'}</span>
        </button>
      </div>
    </header>
  );
};
