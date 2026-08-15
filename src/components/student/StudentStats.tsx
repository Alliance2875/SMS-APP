"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, CalendarCheck, CalendarClock, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getMarks,
  getStudentAttendance,
  getStudentLeaves,
  summarizeAttendance,
} from "@/lib/db";
import type { AttendanceRecord, LeaveRequest, MarkRecord } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/layout/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { AttendanceTrendChart } from "@/components/charts/AttendanceTrendChart";
import { SubjectMarksChart } from "@/components/charts/SubjectMarksChart";
import { LeaveDonutChart } from "@/components/charts/LeaveDonutChart";
import { getErrorMessage } from "@/lib/utils";

function DonutLegend() {
  const items = [
    { label: "Approved", color: "bg-emerald-500" },
    { label: "Pending", color: "bg-amber-500" },
    { label: "Rejected", color: "bg-rose-500" },
  ];
  return (
    <div className="flex items-center justify-center gap-5">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-2 text-sm text-gray-600">
          <span className={`h-3 w-3 rounded-full ${item.color}`} />
          {item.label}
        </span>
      ))}
    </div>
  );
}

export function StudentStats() {
  const { profile } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.studentId) return;
    let mounted = true;
    Promise.all([
      getStudentAttendance(profile.studentId),
      getStudentLeaves(profile.studentId),
      getMarks(profile.studentId),
    ])
      .then(([a, l, m]) => {
        if (!mounted) return;
        setAttendance(a);
        setLeaves(l);
        setMarks(m);
      })
      .catch((e) => {
        if (mounted) setError(getErrorMessage(e));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [profile?.studentId]);

  const summary = useMemo(() => summarizeAttendance(attendance), [attendance]);

  const avgScore = useMemo(() => {
    const scored = marks.filter((mark) => mark.maxScore > 0);
    if (scored.length === 0) return 0;
    const ratio = scored.reduce((sum, mark) => sum + mark.score / mark.maxScore, 0);
    return Math.round((ratio / scored.length) * 100);
  }, [marks]);

  const pendingLeaves = useMemo(
    () => leaves.filter((leave) => leave.status === "pending").length,
    [leaves]
  );

  if (!profile?.studentId) {
    return (
      <Card>
        <EmptyState
          icon={<BarChart3 className="h-10 w-10" />}
          title="No student profile linked"
          description="Ask a teacher to add you to the student roster to view statistics."
        />
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner className="h-8 w-8 text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Attendance rate" value={`${summary.rate}%`} tone="green" />
        <StatCard icon={CalendarClock} label="Pending leaves" value={pendingLeaves} tone="amber" />
        <StatCard icon={GraduationCap} label="Average score" value={`${avgScore}%`} tone="indigo" />
        <StatCard icon={CalendarClock} label="Total absences" value={summary.absent} tone="rose" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Attendance trend" subtitle="Daily attendance percentage" />
          <CardContent>
            <AttendanceTrendChart records={attendance} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Marks by subject" subtitle="Your scores per term" />
          <CardContent>
            <SubjectMarksChart marks={marks} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader title="Leave breakdown" subtitle="Status of your leave requests" />
        <CardContent className="space-y-4">
          <LeaveDonutChart leaves={leaves} />
          <DonutLegend />
        </CardContent>
      </Card>

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
    </div>
  );
}
