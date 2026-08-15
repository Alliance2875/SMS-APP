"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Save } from "lucide-react";
import { getAttendance, getStudents, markAttendance } from "@/lib/db";
import type { AttendanceStatus, Student } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { cn, getErrorMessage, todayISO } from "@/lib/utils";

const statusOptions: { value: AttendanceStatus; label: string; active: string }[] = [
  { value: "present", label: "Present", active: "bg-emerald-600 text-white border-emerald-600" },
  { value: "late", label: "Late", active: "bg-amber-500 text-white border-amber-500" },
  { value: "absent", label: "Absent", active: "bg-rose-600 text-white border-rose-600" },
];

export function AttendanceManager() {
  const [students, setStudents] = useState<Student[]>([]);
  const [drafts, setDrafts] = useState<Record<string, AttendanceStatus>>({});
  const [date, setDate] = useState(todayISO());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([getStudents(), getAttendance()])
      .then(([studentList, attendance]) => {
        if (!mounted) return;
        setStudents(studentList);
        const existing: Record<string, AttendanceStatus> = {};
        attendance.forEach((record) => {
          if (record.date === date) {
            existing[record.studentId] = record.status;
          }
        });
        setDrafts(existing);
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
  }, [date]);

  function setStatus(studentId: string, status: AttendanceStatus) {
    setDrafts((prev) => ({ ...prev, [studentId]: status }));
  }

  const counts = useMemo(() => {
    const tally: Record<AttendanceStatus, number> = { present: 0, late: 0, absent: 0 };
    Object.values(drafts).forEach((status) => {
      tally[status] += 1;
    });
    return tally;
  }, [drafts]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const entries = students.map((student) => ({
        studentId: student.id,
        date,
        status: drafts[student.id] ?? "absent",
      }));
      await markAttendance(entries);
      setMessage(`Attendance for ${date} saved.`);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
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
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Select date" subtitle="Mark attendance for the chosen day" />
          <CardContent className="space-y-4">
            <Input
              id="attendance-date"
              name="attendance-date"
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={todayISO()}
            />
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-lg font-bold text-emerald-600">{counts.present}</p>
                <p className="text-xs text-emerald-700">Present</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-lg font-bold text-amber-600">{counts.late}</p>
                <p className="text-xs text-amber-700">Late</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3">
                <p className="text-lg font-bold text-rose-600">{counts.absent}</p>
                <p className="text-xs text-rose-700">Absent</p>
              </div>
            </div>
            {message && <p className="text-sm text-emerald-600">{message}</p>}
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <Button onClick={() => void handleSave()} loading={saving} className="w-full">
              <Save className="h-4 w-4" />
              Save attendance
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Students" subtitle="Tap a status for each student" />
          <CardContent className="p-0">
            {students.length === 0 ? (
              <EmptyState
                icon={<CalendarCheck className="h-10 w-10" />}
                title="No students yet"
                description="Add students from the Students page to start marking attendance."
              />
            ) : (
              <Table>
                <THead>
                  <TR>
                    <TH>Student</TH>
                    <TH>Grade</TH>
                    <TH className="text-right">Status</TH>
                  </TR>
                </THead>
                <tbody>
                  {students.map((student) => (
                    <TR key={student.id}>
                      <TD className="font-medium text-gray-900">{student.fullName}</TD>
                      <TD className="text-gray-500">
                        {student.grade} {student.section}
                      </TD>
                      <TD>
                        <div className="flex justify-end gap-2">
                          {statusOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setStatus(student.id, option.value)}
                              className={cn(
                                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                                drafts[student.id] === option.value
                                  ? option.active
                                  : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
                              )}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
