export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  SCHOOL_ADMIN = 'SCHOOL_ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export interface School {
  id: string;
  name: string;
  logoUrl: string;
  validUntil: string; // ISO Date
  maxAccounts: number;
  status: 'active' | 'expired' | 'disabled';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string; // "0" for Super Admin generic
  status: 'active' | 'disabled';
  avatarUrl?: string;
  // Specific fields
  grade?: string; // For teachers/students
  assignedCounselorIds?: string[]; // For students, changed to array to support multiple
  graduationYear?: number; // For students
}

export interface Stats {
  totalSchools: number;
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
}

// New Types for Offer Tracking
export type ApplicationRound = 'ED1' | 'ED2' | 'EA' | 'RD' | 'Rolling';
export type ApplicationResult = 'Pending' | 'Admitted' | 'Deferred' | 'Rejected' | 'Waitlisted' | 'Canceled';

export interface Application {
  id: string;
  studentId: string;
  universityName: string;
  major: string;
  round: ApplicationRound;
  result: ApplicationResult;
  notificationDate?: string;
}

// New Types for Recommendation Letters
export type BragSheetStatus = 'Submitted' | 'Pending';
export type WritingStatus = 'Submitted' | 'InProgress' | 'NotStarted';

export interface Recommendation {
  id: string;
  studentId: string;
  recommenderName: string;
  role: string; // e.g., "Counselor", "Math Teacher"
  bragSheetStatus: BragSheetStatus;
  writingStatus: WritingStatus;
  content?: string; // Changed from contentUrl to generic content (text or url)
}

// New Types for Feedback System
export type FeedbackType = 'bug' | 'suggestion' | 'complaint';
export type FeedbackStatus = 'pending' | 'resolved';

export interface Feedback {
  id: string;
  userId: string;
  schoolId: string;
  type: FeedbackType;
  content: string;
  images?: string[]; // URLs to screenshots
  status: FeedbackStatus;
  createdAt: string; // ISO Date string
}