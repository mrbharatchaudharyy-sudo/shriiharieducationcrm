import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, 
  LayoutDashboard, 
  ClipboardList, 
  Settings, 
  Globe, 
  HelpCircle,
  Menu,
  X,
  FileText,
  UserPlus
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggle }) => {
  const { user, setRole, can } = useAuth();
  
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/', visible: true },
    { name: 'Pipeline', icon: ClipboardList, path: '/pipeline', visible: true },
    { name: 'Student Leads', icon: Users, path: '/leads', visible: true },
    { name: 'Uni Search', icon: Globe, path: '/search', visible: true },
    { name: 'Reports', icon: FileText, path: '/reports', visible: can('generate_reports') },
    { name: 'Team', icon: UserPlus, path: '/team', visible: can('manage_users') },
  ];

  const roles: UserRole[] = ['Super Admin', 'Admin', 'Manager', 'Employee'];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 md:hidden backdrop-blur-sm"
          onClick={toggle}
        />
      )}

      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out md:translate-x-0 overflow-y-auto",
        !isOpen && "-translate-x-full"
      )}>
        <div className="flex flex-col h-full min-h-screen">
          <div className="p-8 flex flex-col items-center gap-6">
            <div className="w-full flex items-center justify-center transition-transform hover:scale-105 duration-300">
              <img 
                src="https://shriiharieducation.com/wp-content/uploads/2025/12/SHRIIHARI-LOGO.png" 
                alt="Shriihari Education Logo" 
                className="max-h-24 w-auto object-contain drop-shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-center">
              <h1 className="font-black text-xl text-slate-900 leading-none tracking-tighter">SHRIIHARI</h1>
              <p className="text-[10px] text-blue-600 mt-1.5 uppercase tracking-[0.3em] font-black opacity-80">Admissions CRM</p>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1 mt-4">
            {navItems.filter(i => i.visible).map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 768 && toggle()}
                className={({ isActive }) => cn(
                  "flex items-center gap-4 px-6 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300",
                  isActive 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100 translate-x-1" 
                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1"
                )}
              >
                {({ isActive }) => (
                  <>
                    <item.icon className={cn("w-4 h-4", isActive ? "text-white" : "text-slate-400")} />
                    {item.name}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="p-6 mt-auto">
             <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100 mb-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Debug: Switch Role</p>
                <div className="grid grid-cols-1 gap-2">
                   {roles.map(r => (
                      <button 
                        key={r}
                        onClick={() => setRole(r)}
                        className={cn(
                          "px-3 py-2 rounded-xl text-[9px] font-bold uppercase tracking-wider transition-all",
                          user.role === r 
                            ? "bg-blue-600 text-white shadow-sm" 
                            : "bg-white text-slate-600 border border-slate-100 hover:border-blue-200"
                        )}
                      >
                        {r}
                      </button>
                   ))}
                </div>
             </div>

             <div className="space-y-1">
                {can('system_settings') && (
                  <NavLink
                    to="/settings"
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </NavLink>
                )}
                <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 hover:text-slate-900 transition-all">
                  <HelpCircle className="w-4 h-4" />
                  Support
                </button>
             </div>
          </div>
        </div>
      </aside>
    </>
  );
};
