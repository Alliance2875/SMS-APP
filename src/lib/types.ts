export type Role = "student" | "teacher";

export interface Profile {
  uid: string;
  email: string;
  fullName: string;
  role: Role;
  studentId?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  fullName: string;
  email: string;
  grade: string;
  section: string;
  phone?: string;
  createdAt: string;
}

export type AttendanceStatus = "present" | "late" | "absent";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  teacherUid?: string;
  createdAt: string;
}

export type LeaveType = "sick" | "casual" | "other";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  studentId: string;
  type: LeaveType;
  reason: string;
  fromDate: string;
  toDate: string;
  status: LeaveStatus;
  responseNote?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface MarkRecord {
  id: string;
  studentId: string;
  subject: string;
  term: string;
  score: number;
  maxScore: number;
  createdAt: string;
}
