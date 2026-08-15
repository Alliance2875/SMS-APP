import type {
  AttendanceRecord,
  AttendanceStatus,
  LeaveRequest,
  MarkRecord,
  Profile,
  Student,
} from "./types";

const DAY = 86_400_000;
const now = Date.now();

function iso(daysAgo: number): string {
  return new Date(now - daysAgo * DAY).toISOString();
}

function dateOnly(daysAgo: number): string {
  return new Date(now - daysAgo * DAY).toISOString().slice(0, 10);
}

export const demoProfiles: Profile[] = [
  {
    uid: "demo-student",
    email: "student@demo.com",
    fullName: "Alice Johnson",
    role: "student",
    studentId: "s1",
    createdAt: iso(90),
  },
  {
    uid: "demo-teacher",
    email: "teacher@demo.com",
    fullName: "Mr. James Carter",
    role: "teacher",
    createdAt: iso(90),
  },
];

export const demoStudents: Student[] = [
  { id: "s1", fullName: "Alice Johnson", email: "alice@school.edu", grade: "Grade 10", section: "A", phone: "+1 555-0101", createdAt: iso(90) },
  { id: "s2", fullName: "Bob Smith", email: "bob@school.edu", grade: "Grade 10", section: "A", phone: "+1 555-0102", createdAt: iso(88) },
  { id: "s3", fullName: "Charlie Brown", email: "charlie@school.edu", grade: "Grade 10", section: "A", phone: "+1 555-0103", createdAt: iso(85) },
  { id: "s4", fullName: "Diana Prince", email: "diana@school.edu", grade: "Grade 11", section: "B", phone: "+1 555-0104", createdAt: iso(80) },
  { id: "s5", fullName: "Eve Adams", email: "eve@school.edu", grade: "Grade 11", section: "B", phone: "+1 555-0105", createdAt: iso(75) },
  { id: "s6", fullName: "Frank Wilson", email: "frank@school.edu", grade: "Grade 12", section: "A", phone: "+1 555-0106", createdAt: iso(70) },
];

function statusFor(studentIndex: number, day: number): AttendanceStatus {
  const hash = (studentIndex * 7 + day * 3 + studentIndex * day) % 10;
  if (hash < 6) return "present";
  if (hash < 8) return "late";
  return "absent";
}

function buildAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  for (let day = 0; day < 24; day++) {
    const date = new Date(now - day * DAY);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;
    demoStudents.forEach((student, index) => {
      records.push({
        id: `a-${student.id}-${day}`,
        studentId: student.id,
        date: dateOnly(day),
        status: statusFor(index, day),
        teacherUid: "demo-teacher",
        createdAt: iso(day),
      });
    });
  }
  return records;
}

export const demoAttendance: AttendanceRecord[] = buildAttendance();

export const demoLeaves: LeaveRequest[] = [
  {
    id: "l1",
    studentId: "s1",
    type: "sick",
    reason: "Flu and fever, doctor advised rest.",
    fromDate: dateOnly(2),
    toDate: dateOnly(1),
    status: "approved",
    createdAt: iso(3),
    reviewedAt: iso(2),
  },
  {
    id: "l2",
    studentId: "s2",
    type: "casual",
    reason: "Family function out of town.",
    fromDate: dateOnly(6),
    toDate: dateOnly(5),
    status: "pending",
    createdAt: iso(7),
  },
  {
    id: "l3",
    studentId: "s3",
    type: "sick",
    reason: "Migraine.",
    fromDate: dateOnly(1),
    toDate: dateOnly(1),
    status: "approved",
    createdAt: iso(2),
    reviewedAt: iso(1),
  },
  {
    id: "l4",
    studentId: "s4",
    type: "other",
    reason: "Medical appointment.",
    fromDate: dateOnly(9),
    toDate: dateOnly(8),
    status: "pending",
    createdAt: iso(10),
  },
  {
    id: "l5",
    studentId: "s5",
    type: "casual",
    reason: "Sibling's graduation ceremony.",
    fromDate: dateOnly(4),
    toDate: dateOnly(3),
    status: "rejected",
    responseNote: "Please provide a guardian note.",
    createdAt: iso(5),
    reviewedAt: iso(4),
  },
];

const subjects = ["Mathematics", "Science", "English", "History", "Art"];

function buildMarks(): MarkRecord[] {
  const records: MarkRecord[] = [];
  demoStudents.forEach((student) => {
    subjects.forEach((subject, sIndex) => {
      ["Term 1", "Term 2"].forEach((term, tIndex) => {
        const seed = (sIndex * 7 + tIndex * 11 + student.id.charCodeAt(1)) % 41;
        const score = Math.min(100, 55 + seed);
        records.push({
          id: `m-${student.id}-${sIndex}-${tIndex}`,
          studentId: student.id,
          subject,
          term,
          score,
          maxScore: 100,
          createdAt: iso(30),
        });
      });
    });
  });
  return records;
}

export const demoMarks: MarkRecord[] = buildMarks();
