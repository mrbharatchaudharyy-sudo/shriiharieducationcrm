import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User;
  setRole: (role: UserRole) => void;
  can: (permission: keyof typeof PERMISSIONS) => boolean;
}

const STORAGE_KEY = 'edu_crm_auth';

// Permission keys mapping to the provided table
const PERMISSIONS = {
  view_all_leads: ['Super Admin', 'Admin', 'Manager'],
  bulk_upload: ['Super Admin', 'Admin'],
  assign_leads: ['Super Admin', 'Admin', 'Manager'],
  delete_leads: ['Super Admin'],
  manage_users: ['Super Admin', 'Admin'],
  view_team_dashboard: ['Super Admin', 'Admin', 'Manager'],
  generate_reports: ['Super Admin', 'Admin'],
  system_settings: ['Super Admin'],
  reopen_leads: ['Super Admin', 'Admin', 'Manager'],
};

const DEFAULT_USER: User = {
  id: 'u1',
  name: 'Demo Admin',
  email: 'admin@shriihari.com',
  role: 'Super Admin',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&q=80'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_USER;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }, [user]);

  const setRole = (role: UserRole) => {
    setUser(prev => ({ ...prev, role }));
  };

  const can = (permission: keyof typeof PERMISSIONS) => {
    return (PERMISSIONS[permission] as string[]).includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, setRole, can }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
