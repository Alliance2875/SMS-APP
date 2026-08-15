import { supabase } from "./supabase";
import {
  demoAttendance,
  demoLeaves,
  demoMarks,
  demoProfiles,
  demoStudents,
} from "./demo";
import type {
  AttendanceRecord,
  AttendanceStatus,
  LeaveRequest,
  LeaveStatus,
  MarkRecord,
  Profile,
  Role,
  Student,
} from "./types";
import { uid } from "./utils";

const isDemo = !supabase;

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

let demoStudentsState: Student[] = [...demoStudents];
let demoAttendanceState: AttendanceRecord[] = [...demoAttendance];
let demoLeavesState: LeaveRequest[] = [...demoLeaves];
let demoMarksState: MarkRecord[] = [...demoMarks];

/* ------------------------- profiles ------------------------- */

interface ProfileRow {
  uid: string;
  email: string | null;
  full_name: string | null;
  role: string;
  student_id: string | null;
  created_at: string;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    uid: row.uid,
    email: row.email ?? "",
    fullName: row.full_name ?? row.email ?? "",
    role: row.role === "teacher" ? "teacher" : "student",
    studentId: row.student_id ?? undefined,
    createdAt: row.created_at,
  };
}

export async function getProfile(profileUid: string): Promise<Profile | null> {
  if (isDemo) {
    await delay();
    return demoProfiles.find((p) => p.uid === profileUid) ?? null;
  }
  const { data, error } = await supabase!
    .from("profiles")
    .select("uid, email, full_name, role, student_id, created_at")
    .eq("uid", profileUid)
    .maybeSingle();
  if (error) throw error;
  return data ? mapProfile(data) : null;
}

export async function createProfile(profile: Profile): Promise<void> {
  if (isDemo) {
    await delay();
    demoProfiles.push(profile);
    return;
  }
  const { error } = await supabase!.from("profiles").insert({
    uid: profile.uid,
    email: profile.email,
    full_name: profile.fullName,
    role: profile.role,
    student_id: profile.studentId ?? null,
  });
  if (error) throw error;
}

/* ------------------------- students ------------------------- */

interface StudentRow {
  id: string;
  full_name: string;
  email: string | null;
  grade: string | null;
  section: string | null;
  phone: string | null;
  created_at: string;
}

function mapStudent(row: StudentRow): Student {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email ?? "",
    grade: row.grade ?? "",
    section: row.section ?? "",
    phone: row.phone ?? "",
    createdAt: row.created_at,
  };
}

export async function getStudents(): Promise<Student[]> {
  if (isDemo) {
    await delay();
    return [...demoStudentsState];
  }
  const { data, error } = await supabase!
    .from("students")
    .select("id, full_name, email, grade, section, phone, created_at")
    .order("full_name");
  if (error) throw error;
  return (data ?? []).map(mapStudent);
}

export async function addStudent(
  input: Omit<Student, "id" | "createdAt">
): Promise<Student> {
  const student: Student = { ...input, id: uid(), createdAt: new Date().toISOString() };
  if (isDemo) {
    await delay();
    demoStudentsState = [student, ...demoStudentsState];
    return student;
  }
  const { data, error } = await supabase!
    .from("students")
    .insert({
      full_name: input.fullName,
      email: input.email,
      grade: input.grade,
      section: input.section,
      phone: input.phone ?? null,
    })
    .select("id, full_name, email, grade, section, phone, created_at")
    .single();
  if (error) throw error;
  return mapStudent(data);
}

/* ------------------------- attendance ------------------------ */

interface AttendanceRow {
  id: string;
  student_id: string;
  date: string;
  status: string;
  teacher_uid: string | null;
  created_at: string;
}

function mapAttendance(row: AttendanceRow): AttendanceRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    date: row.date,
    status: row.status as AttendanceStatus,
    teacherUid: row.teacher_uid ?? undefined,
    createdAt: row.created_at,
  };
}

export async function getAttendance(): Promise<AttendanceRecord[]> {
  if (isDemo) {
    await delay();
    return [...demoAttendanceState];
  }
  const { data, error } = await supabase!
    .from("attendance")
    .select("id, student_id, date, status, teacher_uid, created_at")
    .order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapAttendance);
}

export async function getStudentAttendance(studentId: string): Promise<AttendanceRecord[]> {
  const all = await getAttendance();
  return all.filter((record) => record.studentId === studentId);
}

export async function markAttendance(
  entries: { studentId: string; date: string; status: AttendanceStatus }[]
): Promise<void> {
  if (isDemo) {
    await delay();
    for (const entry of entries) {
      const existing = demoAttendanceState.find(
        (record) => record.studentId === entry.studentId && record.date === entry.date
      );
      if (existing) {
        existing.status = entry.status;
      } else {
        demoAttendanceState = [
          {
            id: uid(),
            studentId: entry.studentId,
            date: entry.date,
            status: entry.status,
            createdAt: new Date().toISOString(),
          },
          ...demoAttendanceState,
        ];
      }
    }
    return;
  }
  const rows = entries.map((entry) => ({
    student_id: entry.studentId,
    date: entry.date,
    status: entry.status,
    teacher_uid: "system",
  }));
  const { error } = await supabase!
    .from("attendance")
    .upsert(rows, { onConflict: "student_id,date" });
  if (error) throw error;
}

/* --------------------------- leaves --------------------------- */

interface LeaveRow {
  id: string;
  student_id: string;
  type: string;
  reason: string | null;
  from_date: string;
  to_date: string;
  status: string;
  response_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

function mapLeave(row: LeaveRow): LeaveRequest {
  return {
    id: row.id,
    studentId: row.student_id,
    type: row.type as LeaveRequest["type"],
    reason: row.reason ?? "",
    fromDate: row.from_date,
    toDate: row.to_date,
    status: row.status as LeaveStatus,
    responseNote: row.response_note ?? undefined,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at ?? undefined,
  };
}

export async function getLeaves(): Promise<LeaveRequest[]> {
  if (isDemo) {
    await delay();
    return [...demoLeavesState];
  }
  const { data, error } = await supabase!
    .from("leaves")
    .select("id, student_id, type, reason, from_date, to_date, status, response_note, created_at, reviewed_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapLeave);
}

export async function getStudentLeaves(studentId: string): Promise<LeaveRequest[]> {
  const all = await getLeaves();
  return all.filter((leave) => leave.studentId === studentId);
}

export async function addLeave(
  leave: Omit<LeaveRequest, "id" | "status" | "createdAt">
): Promise<void> {
  if (isDemo) {
    await delay();
    demoLeavesState = [
      { ...leave, id: uid(), status: "pending", createdAt: new Date().toISOString() },
      ...demoLeavesState,
    ];
    return;
  }
  const { error } = await supabase!.from("leaves").insert({
    student_id: leave.studentId,
    type: leave.type,
    reason: leave.reason,
    from_date: leave.fromDate,
    to_date: leave.toDate,
  });
  if (error) throw error;
}

export async function updateLeaveStatus(
  id: string,
  status: LeaveStatus,
  responseNote?: string
): Promise<void> {
  if (isDemo) {
    await delay();
    const leave = demoLeavesState.find((item) => item.id === id);
    if (leave) {
      leave.status = status;
      leave.responseNote = responseNote;
      leave.reviewedAt = new Date().toISOString();
    }
    return;
  }
  const { error } = await supabase!
    .from("leaves")
    .update({ status, response_note: responseNote ?? null, reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

/* --------------------------- marks ---------------------------- */

interface MarkRow {
  id: string;
  student_id: string;
  subject: string;
  term: string;
  score: number;
  max_score: number;
  created_at: string;
}

function mapMark(row: MarkRow): MarkRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    subject: row.subject,
    term: row.term,
    score: row.score,
    maxScore: row.max_score,
    createdAt: row.created_at,
  };
}

export async function getMarks(studentId?: string): Promise<MarkRecord[]> {
  if (isDemo) {
    await delay();
    return studentId
      ? demoMarksState.filter((mark) => mark.studentId === studentId)
      : [...demoMarksState];
  }
  let query = supabase!
    .from("marks")
    .select("id, student_id, subject, term, score, max_score, created_at")
    .order("term");
  if (studentId) query = query.eq("student_id", studentId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapMark);
}

export async function addMark(
  mark: Omit<MarkRecord, "id" | "createdAt">
): Promise<void> {
  if (isDemo) {
    await delay();
    demoMarksState = [
      { ...mark, id: uid(), createdAt: new Date().toISOString() },
      ...demoMarksState,
    ];
    return;
  }
  const { error } = await supabase!.from("marks").insert({
    student_id: mark.studentId,
    subject: mark.subject,
    term: mark.term,
    score: mark.score,
    max_score: mark.maxScore,
  });
  if (error) throw error;
}

/* --------------------------- stats ---------------------------- */

export interface AttendanceSummary {
  total: number;
  present: number;
  late: number;
  absent: number;
  rate: number;
}

export function summarizeAttendance(records: AttendanceRecord[]): AttendanceSummary {
  const total = records.length;
  const present = records.filter((record) => record.status === "present").length;
  const late = records.filter((record) => record.status === "late").length;
  const absent = records.filter((record) => record.status === "absent").length;
  return {
    total,
    present,
    late,
    absent,
    rate: total > 0 ? Math.round(((present + late) / total) * 100) : 0,
  };
}

export function findStudentName(students: Student[], studentId: string): string {
  return students.find((student) => student.id === studentId)?.fullName ?? "Student";
}

export function roleOf(profile: Profile | null): Role {
  return profile?.role ?? "student";
}
