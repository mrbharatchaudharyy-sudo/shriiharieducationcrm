import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LeadProvider } from './context/LeadContext';
import { AuthProvider } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { LeadList } from './components/LeadList';
import { LeadDetails } from './components/LeadDetails';
import { KanbanBoard } from './components/KanbanBoard';
import { UniversitySearch } from './components/UniversitySearch';
import { Reports } from './components/Reports';
import { TeamManagement } from './components/TeamManagement';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <Router>
      <AuthProvider>
        <LeadProvider>
          <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
          <Sidebar 
            isOpen={isSidebarOpen} 
            toggle={() => setIsSidebarOpen(!isSidebarOpen)} 
          />
          
          <div className="flex flex-col md:pl-64 min-h-screen transition-all duration-300">
            <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
            
            <main className="flex-1 p-4 md:p-10 lg:p-12 max-w-[1600px] mx-auto w-full">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pipeline" element={<KanbanBoard />} />
                <Route path="/leads" element={<LeadList />} />
                <Route path="/leads/:id" element={<LeadDetails />} />
                <Route path="/search" element={<UniversitySearch />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/team" element={<TeamManagement />} />
                <Route path="/settings" element={<div className="p-12 text-center text-slate-500 font-black uppercase tracking-widest bg-white rounded-3xl border border-slate-100">Settings coming soon</div>} />
              </Routes>
            </main>
            
            <footer className="py-6 px-4 md:px-8 text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">
              Shriihari Education CRM • v1.0.0 • Premium Admissions Portal
            </footer>
          </div>
        </div>
        </LeadProvider>
      </AuthProvider>
    </Router>
  );
}
