/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export type LeadStatus = 
  | 'New Lead' 
  | 'Call' 
  | 'Call Received' 
  | 'Interested' 
  | 'Not Interested' 
  | 'In Future' 
  | 'Schedule Meeting' 
  | 'Applied' 
  | 'Visa Processing' 
  | 'Won' 
  | 'Closed';

export type Country = 'Russia' | 'Kazakhstan' | 'Uzbekistan' | 'Georgia' | 'Europe';

export interface University {
  id: string;
  name: string;
  country: Country;
  tuitionFeePerYear: string;
  hostelFeePerYear: string;
  eligibility: string;
  medium: 'English' | 'Russian' | 'Bilingual';
  ranking: string;
  intake: string;
  description: string;
}

export interface StudentDocument {
  id: string;
  type: 'Passport' | 'Academic Record (12th)' | 'NEET Scorecard' | 'Other';
  status: 'Pending' | 'Verified' | 'Rejected';
  url: string;
  uploadedAt: string;
}

export interface FollowUp {
  id: string;
  date: string;
  time?: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Document Task';
  status: 'Pending' | 'Completed' | 'Missed';
  notes: string;
  createdAt: string;
}

export type Qualification = '10th' | '12th' | 'Graduate' | 'Post-Graduate';
export type VisaType = 'Student Visa' | 'Work Permit' | 'PR' | 'Tourist';
export type LeadSource = 'Walk-in' | 'Referral' | 'Website' | 'Social Media' | 'Event';

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: 'Counselor' | 'Manager' | 'Admin';
  status: 'Active' | 'Inactive';
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  city: string;
  country: string; // Current location
  destination: Country | string; // Country of Interest
  course: string; // Course / Program
  visaType?: VisaType;
  leadSource?: LeadSource;
  qualification?: Qualification;
  englishTestScore?: string; // IELTS / TOEFL / PTE
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastFollowUpDate?: string;
  nextFollowUpDate?: string;
  score?: number; // 0-100 (Hot/Warm/Cold)
  budget?: string;
  neetScore?: number;
  counselorName: string;
  documents: StudentDocument[];
  followUps: FollowUp[];
}

export const QUALIFICATIONS: Qualification[] = ['10th', '12th', 'Graduate', 'Post-Graduate'];
export const VISA_TYPES: VisaType[] = ['Student Visa', 'Work Permit', 'PR', 'Tourist'];
export const LEAD_SOURCES: LeadSource[] = ['Walk-in', 'Referral', 'Website', 'Social Media', 'Event'];

export const STATUS_COLORS: Record<LeadStatus, string> = {
  'New Lead': 'bg-blue-500 text-white border-blue-600',
  'Call': 'bg-indigo-500 text-white border-indigo-600',
  'Call Received': 'bg-cyan-500 text-white border-cyan-600',
  'Interested': 'bg-emerald-500 text-white border-emerald-600',
  'Not Interested': 'bg-rose-500 text-white border-rose-600',
  'In Future': 'bg-amber-500 text-white border-amber-600',
  'Schedule Meeting': 'bg-purple-500 text-white border-purple-600',
  'Applied': 'bg-blue-600 text-white border-blue-700',
  'Visa Processing': 'bg-indigo-600 text-white border-indigo-700',
  'Won': 'bg-emerald-600 text-white border-emerald-700',
  'Closed': 'bg-slate-500 text-white border-slate-600'
};

export const STATUS_OPTIONS: LeadStatus[] = [
  'New Lead', 
  'Call', 
  'Call Received', 
  'Interested', 
  'Not Interested', 
  'In Future', 
  'Schedule Meeting',
  'Applied',
  'Visa Processing',
  'Won',
  'Closed'
];

export const COUNTRIES: Country[] = ['Russia', 'Kazakhstan', 'Uzbekistan', 'Georgia', 'Europe'];
