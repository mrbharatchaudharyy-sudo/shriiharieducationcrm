import React, { createContext, useContext, useState, useEffect } from 'react';
import { Lead, LeadStatus, University, Country, FollowUp, Agent } from '../types';

interface LeadContextType {
  leads: Lead[];
  agents: Agent[];
  universities: University[];
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>) => void;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  getLead: (id: string) => Lead | undefined;
  addFollowUp: (leadId: string, followup: Omit<FollowUp, 'id' | 'createdAt'>) => void;
  bulkAddLeads: (leads: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>[]) => void;
  addAgent: (agent: Omit<Agent, 'id' | 'createdAt'>) => void;
}

const LeadContext = createContext<LeadContextType | undefined>(undefined);

const STORAGE_KEY = 'mbbs_crm_leads';
const AGENTS_STORAGE_KEY = 'mbbs_crm_agents';

const UNIVERSITIES: University[] = [
  {
    id: 'u1',
    name: 'Kazan Federal University',
    country: 'Russia',
    tuitionFeePerYear: '$4,500',
    hostelFeePerYear: '$600',
    eligibility: '50% in PCB, NEET Qualified',
    medium: 'English',
    ranking: 'Top 10 in Russia',
    intake: 'September',
    description: 'One of the oldest and most prestigious universities in Russia.'
  },
  {
    id: 'u2',
    name: 'Tbilisi State Medical University',
    country: 'Georgia',
    tuitionFeePerYear: '$8,000',
    hostelFeePerYear: '$1,200',
    eligibility: '60% in PCB, NEET Mandatory',
    medium: 'English',
    ranking: 'No. 1 in Georgia',
    intake: 'March / October',
    description: 'Leading medical institution in the Caucasus region.'
  },
  {
    id: 'u3',
    name: 'Asfendiyarov Kazakh National Medical University',
    country: 'Kazakhstan',
    tuitionFeePerYear: '$5,000',
    hostelFeePerYear: '$800',
    eligibility: 'NEET Qualified, 12th PCB',
    medium: 'English',
    ranking: 'Premier Med school',
    intake: 'September',
    description: 'Located in Almaty, highly preferred by Indian students.'
  }
];

const INITIAL_LEADS: Lead[] = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    email: 'rajesh@example.com',
    phone: '+91 9123456789',
    city: 'New Delhi',
    country: 'India',
    destination: 'Russia',
    course: 'MBBS',
    visaType: 'Student Visa',
    leadSource: 'Website',
    qualification: '12th',
    status: 'Call',
    notes: 'Interested in Kazan. NEET score 450.',
    neetScore: 450,
    budget: '$30,000 Total',
    counselorName: 'Amit Singh',
    documents: [],
    followUps: [
      {
        id: 'f1',
        date: new Date(Date.now() + 86400000).toISOString(),
        type: 'Call',
        status: 'Pending',
        notes: 'Call to discuss Kazan fees',
        createdAt: new Date().toISOString()
      }
    ],
    nextFollowUpDate: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    score: 75
  },
  {
    id: '2',
    name: 'Anjali Sharma',
    email: 'anjali@example.com',
    phone: '+91 8888888888',
    city: 'Mumbai',
    country: 'India',
    destination: 'Georgia',
    course: 'MBBS',
    visaType: 'Student Visa',
    leadSource: 'Referral',
    qualification: 'Graduate',
    status: 'Schedule Meeting',
    notes: 'High budget, wants top university.',
    neetScore: 520,
    budget: '$50,000 Total',
    counselorName: 'Priya Joshi',
    documents: [
      { id: 'd1', type: 'Passport', status: 'Verified', url: '#', uploadedAt: new Date().toISOString() }
    ],
    followUps: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    score: 95
  }
];

const INITIAL_AGENTS: Agent[] = [
  { id: 'a1', name: 'Amit Singh', email: 'amit@example.com', role: 'Counselor', status: 'Active', createdAt: new Date().toISOString() },
  { id: 'a2', name: 'Priya Joshi', email: 'priya@example.com', role: 'Counselor', status: 'Active', createdAt: new Date().toISOString() },
];

export const LeadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [agents, setAgents] = useState<Agent[]>(() => {
    const stored = localStorage.getItem(AGENTS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : INITIAL_AGENTS;
  });
  const [leads, setLeads] = useState<Lead[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return INITIAL_LEADS;
    
    try {
      const parsed = JSON.parse(stored) as Lead[];
      // Migrate old data missing followUps or documents
      return parsed.map(lead => ({
        ...lead,
        documents: lead.documents || [],
        followUps: lead.followUps || []
      }));
    } catch (e) {
      console.error('Failed to parse leads from localStorage', e);
      return INITIAL_LEADS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem(AGENTS_STORAGE_KEY, JSON.stringify(agents));
  }, [agents]);

  const addAgent = (agentData: Omit<Agent, 'id' | 'createdAt'>) => {
    const newAgent: Agent = {
      ...agentData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setAgents(prev => [...prev, newAgent]);
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>) => {
    const newLead: Lead = {
      ...leadData,
      id: crypto.randomUUID(),
      documents: [],
      followUps: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLeads(prev => [newLead, ...prev]);
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(lead => 
      lead.id === id 
        ? { ...lead, ...updates, updatedAt: new Date().toISOString() } 
        : lead
    ));
  };

  const deleteLead = (id: string) => {
    setLeads(prev => prev.filter(lead => lead.id !== id));
  };

  const getLead = (id: string) => leads.find(l => l.id === id);

  const addFollowUp = (leadId: string, followup: Omit<FollowUp, 'id' | 'createdAt'>) => {
    const newFollowUp: FollowUp = {
      ...followup,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    setLeads(prev => prev.map(lead => {
      if (lead.id !== leadId) return lead;

      const newFollowUps = [...lead.followUps, newFollowUp];
      
      // Update system dates
      const completed = newFollowUps.filter(f => f.status === 'Completed').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const pending = newFollowUps.filter(f => f.status === 'Pending').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      return { 
        ...lead, 
        followUps: newFollowUps,
        lastFollowUpDate: completed.length > 0 ? completed[0].date : lead.lastFollowUpDate,
        nextFollowUpDate: pending.length > 0 ? pending[0].date : undefined,
        updatedAt: new Date().toISOString() 
      };
    }));
  };

  const bulkAddLeads = (newLeadsData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>[]) => {
    const timestamp = new Date().toISOString();
    const processedLeads: Lead[] = newLeadsData.map(l => ({
      ...l,
      id: crypto.randomUUID(),
      documents: [],
      followUps: [],
      createdAt: timestamp,
      updatedAt: timestamp
    }));

    setLeads(prev => [...processedLeads, ...prev]);
  };

  return (
    <LeadContext.Provider value={{ leads, agents, universities: UNIVERSITIES, addLead, updateLead, deleteLead, getLead, addFollowUp, bulkAddLeads, addAgent }}>
      {children}
    </LeadContext.Provider>
  );
};

export const useLeads = () => {
  const context = useContext(LeadContext);
  if (!context) throw new Error('useLeads must be used within a LeadProvider');
  return context;
};
