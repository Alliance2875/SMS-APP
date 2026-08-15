"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, ClipboardCheck, GraduationCap, Users } from "lucide-react";
import {
  getAttendance,
  getLeaves,
  getStudents,
  summarizeAttendance,
} from "@/lib/db";
import type { AttendanceRecord, LeaveRequest, Student } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/layout/StatCard";
import { Spinner } from "@/components/ui/Spinner";
import { AttendanceTrendChart } from "@/components/charts/AttendanceTrendChart";
import { GradeDistributionChart } from "@/components/charts/GradeDistributionChart";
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

export function TeacherStats() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([getAttendance(), getLeaves(), getStudents()])
      .then(([a, l, s]) => {
        if (!mounted) return;
        setAttendance(a);
        setLeaves(l);
        setStudents(s);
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
  }, []);

  const summary = useMemo(() => summarizeAttendance(attendance), [attendance]);
  const pendingLeaves = useMemo(
    () => leaves.filter((leave) => leave.status === "pending").length,
    [leaves]
  );
  const approvedLeaves = useMemo(
    () => leaves.filter((leave) => leave.status === "approved").length,
    [leaves]
  );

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
        <StatCard icon={Users} label="Total students" value={students.length} tone="indigo" />
        <StatCard icon={BarChart3} label="Overall attendance" value={`${summary.rate}%`} tone="green" />
        <StatCard icon={ClipboardCheck} label="Pending leaves" value={pendingLeaves} tone="amber" />
        <StatCard icon={GraduationCap} label="Approved leaves" value={approvedLeaves} tone="sky" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Attendance trend" subtitle="Daily attendance rate across all students" />
          <CardContent>
            <AttendanceTrendChart records={attendance} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Students per grade" subtitle="Distribution of the student roster" />
          <CardContent>
            <GradeDistributionChart students={students} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader title="Leave requests" subtitle="Approved, pending and rejected" />
        <CardContent className="space-y-4">
          <LeaveDonutChart leaves={leaves} />
          <DonutLegend />
        </CardContent>
      </Card>

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
    </div>
  );
}
