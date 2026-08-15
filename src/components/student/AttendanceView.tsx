"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, CalendarX, CalendarClock, Percent } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getStudentAttendance, summarizeAttendance } from "@/lib/db";
import type { AttendanceRecord } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/layout/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { statusBadge } from "@/components/ui/Badge";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { AttendanceTrendChart } from "@/components/charts/AttendanceTrendChart";
import { formatDate, getErrorMessage } from "@/lib/utils";

export function AttendanceView() {
  const { profile } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.studentId) return;
    let mounted = true;
    getStudentAttendance(profile.studentId)
      .then((data) => {
        if (mounted) setRecords(data);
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

  const summary = useMemo(() => summarizeAttendance(records), [records]);
  const sorted = useMemo(
    () => [...records].sort((a, b) => b.date.localeCompare(a.date)),
    [records]
  );

  if (!profile?.studentId) {
    return (
      <Card>
        <EmptyState
          icon={<CalendarCheck className="h-10 w-10" />}
          title="No student profile linked"
          description="A teacher has not linked you to the student roster yet. Please ask your teacher to add you as a student."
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
        <StatCard icon={CalendarClock} label="Present" value={summary.present} hint={`${summary.total} total days`} tone="indigo" />
        <StatCard icon={CalendarClock} label="Late" value={summary.late} tone="amber" />
        <StatCard icon={CalendarX} label="Absent" value={summary.absent} tone="rose" />
      </div>

      <Card>
        <CardHeader title="Attendance trend" subtitle="Your attendance rate over recent school days" />
        <CardContent>
          <AttendanceTrendChart records={records} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Attendance log" subtitle="Every recorded school day" />
        <CardContent className="p-0">
          {sorted.length === 0 ? (
            <EmptyState
              icon={<Percent className="h-10 w-10" />}
              title="No attendance recorded yet"
              description="Your teacher has not marked attendance for you yet."
            />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Date</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <tbody>
                {sorted.map((record) => (
                  <TR key={record.id}>
                    <TD>{formatDate(record.date)}</TD>
                    <TD>{statusBadge(record.status)}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
    </div>
  );
}
