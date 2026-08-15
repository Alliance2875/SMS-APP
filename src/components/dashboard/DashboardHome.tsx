"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CalendarClock,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getAttendance,
  getLeaves,
  getMarks,
  getStudentAttendance,
  getStudentLeaves,
  getStudents,
  summarizeAttendance,
} from "@/lib/db";
import type { AttendanceRecord, LeaveRequest, MarkRecord, Student } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import { StatCard } from "@/components/layout/StatCard";
import { cn, initials } from "@/lib/utils";

interface QuickLink {
  href: string;
  label: string;
  description: string;
  icon: typeof CalendarCheck;
}

const studentLinks: QuickLink[] = [
  { href: "/dashboard/student/attendance", label: "My Attendance", description: "View your daily attendance record", icon: CalendarCheck },
  { href: "/dashboard/student/leave", label: "Leave / Sick", description: "Apply for sick or casual leave", icon: CalendarClock },
  { href: "/dashboard/student/report", label: "Report", description: "See your marks and grades", icon: FileText },
  { href: "/dashboard/student/statistics", label: "Statistics", description: "Charts of your performance", icon: BarChart3 },
];

const teacherLinks: QuickLink[] = [
  { href: "/dashboard/teacher/attendance", label: "Mark Attendance", description: "Record daily student attendance", icon: CalendarCheck },
  { href: "/dashboard/teacher/approvals", label: "Approve Leave / Sick", description: "Review student leave requests", icon: ClipboardCheck },
  { href: "/dashboard/teacher/students", label: "Students", description: "Add and manage students", icon: Users },
  { href: "/dashboard/teacher/statistics", label: "Statistics", description: "School-wide charts and trends", icon: BarChart3 },
];

export function DashboardHome() {
  const { profile, demoMode } = useAuth();
  const isTeacher = profile?.role === "teacher";

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);

  useEffect(() => {
    let mounted = true;
    if (!profile) return;

    const attendancePromise = isTeacher
      ? getAttendance()
      : profile.studentId
        ? getStudentAttendance(profile.studentId)
        : Promise.resolve([] as AttendanceRecord[]);

    const leavesPromise = isTeacher ? getLeaves() : getStudentLeaves(profile.studentId ?? "none");

    Promise.all([
      attendancePromise,
      leavesPromise,
      isTeacher ? getStudents() : Promise.resolve([] as Student[]),
      isTeacher ? Promise.resolve([] as MarkRecord[]) : getMarks(profile.studentId ?? "none"),
    ])
      .then(([a, l, s, m]) => {
        if (!mounted) return;
        setAttendance(a);
        setLeaves(l);
        setStudents(s);
        setMarks(m);
      })
      .catch(() => {
        if (!mounted) return;
        setAttendance([]);
        setLeaves([]);
        setStudents([]);
        setMarks([]);
      });
    return () => {
      mounted = false;
    };
  }, [isTeacher, profile]);

  const summary = useMemo(() => summarizeAttendance(attendance), [attendance]);
  const pendingLeaves = useMemo(
    () => leaves.filter((leave) => leave.status === "pending").length,
    [leaves]
  );

  const avgScore = useMemo(() => {
    const scored = marks.filter((mark) => mark.maxScore > 0);
    if (scored.length === 0) return 0;
    return Math.round(
      (scored.reduce((sum, mark) => sum + mark.score / mark.maxScore, 0) / scored.length) * 100
    );
  }, [marks]);

  const links = isTeacher ? teacherLinks : studentLinks;

  const stats = isTeacher
    ? [
        { icon: Users, label: "Total students", value: students.length, tone: "indigo" as const },
        { icon: BarChart3, label: "Attendance rate", value: `${summary.rate}%`, tone: "green" as const },
        { icon: ClipboardCheck, label: "Pending leaves", value: pendingLeaves, tone: "amber" as const },
        { icon: CalendarClock, label: "Approved leaves", value: leaves.filter((l) => l.status === "approved").length, tone: "sky" as const },
      ]
    : [
        { icon: BarChart3, label: "Attendance rate", value: `${summary.rate}%`, tone: "green" as const },
        { icon: CalendarClock, label: "Pending leaves", value: pendingLeaves, tone: "amber" as const },
        { icon: GraduationCap, label: "Average score", value: `${avgScore}%`, tone: "indigo" as const },
        { icon: CalendarCheck, label: "Days present", value: summary.present, tone: "sky" as const },
      ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-0 bg-gradient-to-br from-indigo-600 to-violet-600">
        <div className="flex flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-lg font-bold text-white">
              {initials(profile?.fullName ?? "User")}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white sm:text-xl">
                Welcome back, {profile?.fullName?.split(" ")[0] ?? "there"}
              </h2>
              <p className="text-sm text-indigo-100">
                You are signed in as a {profile?.role ?? "student"}.
              </p>
            </div>
          </div>
          {demoMode && (
            <Badge variant="indigo" className="items-center gap-1 bg-white/15 text-white ring-white/30">
              <Sparkles className="h-3 w-3" />
              Demo mode — add credentials to go live
            </Badge>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            tone={stat.tone}
          />
        ))}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Quick access
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardContent className="flex h-full flex-col gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <link.icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-indigo-500" />
                  </div>
                  <div>
                    <p className={cn("font-semibold text-gray-900")}>{link.label}</p>
                    <p className="mt-0.5 text-sm text-gray-500">{link.description}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
