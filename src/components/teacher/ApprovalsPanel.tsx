"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardCheck, X } from "lucide-react";
import { getLeaves, getStudents, updateLeaveStatus } from "@/lib/db";
import type { LeaveRequest, LeaveStatus, Student } from "@/lib/types";
import { Badge, statusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Spinner } from "@/components/ui/Spinner";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { formatDate, getErrorMessage } from "@/lib/utils";

const typeLabels: Record<LeaveRequest["type"], string> = {
  sick: "Sick",
  casual: "Casual",
  other: "Other",
};

export function ApprovalsPanel() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [note, setNote] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const nameOf = (studentId: string) =>
    students.find((student) => student.id === studentId)?.fullName ?? "Student";

  useEffect(() => {
    let mounted = true;
    Promise.all([getLeaves(), getStudents()])
      .then(([leaveList, studentList]) => {
        if (!mounted) return;
        setLeaves(leaveList);
        setStudents(studentList);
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

  const pending = useMemo(() => leaves.filter((l) => l.status === "pending"), [leaves]);
  const history = useMemo(
    () => leaves.filter((l) => l.status !== "pending"),
    [leaves]
  );

  async function handleReview(id: string, status: LeaveStatus) {
    setBusyId(id);
    setError(null);
    try {
      await updateLeaveStatus(id, status, note[id]?.trim() || undefined);
      const refreshed = await getLeaves();
      setLeaves(refreshed);
      setNote((prev) => ({ ...prev, [id]: "" }));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusyId(null);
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
      <Card>
        <CardHeader
          title="Pending requests"
          subtitle="Approve or reject student leave and sick requests"
          action={<Badge variant="amber">{pending.length} pending</Badge>}
        />
        <CardContent className="p-0">
          {pending.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-10 w-10" />}
              title="No pending requests"
              description="When students apply for leave, their requests appear here."
            />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Student</TH>
                  <TH>Type</TH>
                  <TH>Dates</TH>
                  <TH>Reason</TH>
                  <TH>Review note</TH>
                  <TH className="text-right">Action</TH>
                </TR>
              </THead>
              <tbody>
                {pending.map((leave) => (
                  <TR key={leave.id}>
                    <TD className="font-medium text-gray-900">{nameOf(leave.studentId)}</TD>
                    <TD className="capitalize">{typeLabels[leave.type]}</TD>
                    <TD>
                      {formatDate(leave.fromDate)} – {formatDate(leave.toDate)}
                    </TD>
                    <TD className="max-w-[220px] truncate" title={leave.reason}>
                      {leave.reason}
                    </TD>
                    <TD>
                      <Input
                        id={`note-${leave.id}`}
                        name="note"
                        placeholder="Optional note"
                        value={note[leave.id] ?? ""}
                        onChange={(e) =>
                          setNote((prev) => ({ ...prev, [leave.id]: e.target.value }))
                        }
                        className="min-w-[130px] py-1.5"
                      />
                    </TD>
                    <TD>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="success"
                          loading={busyId === leave.id}
                          onClick={() => void handleReview(leave.id, "approved")}
                        >
                          <Check className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => void handleReview(leave.id, "rejected")}
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Approved / rejected" subtitle="Recently reviewed requests" />
        <CardContent className="p-0">
          {history.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="h-10 w-10" />}
              title="Nothing reviewed yet"
              description="Reviewed requests will be listed here."
            />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Student</TH>
                  <TH>Type</TH>
                  <TH>Dates</TH>
                  <TH>Reason</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <tbody>
                {history.map((leave) => (
                  <TR key={leave.id}>
                    <TD className="font-medium text-gray-900">{nameOf(leave.studentId)}</TD>
                    <TD className="capitalize">{typeLabels[leave.type]}</TD>
                    <TD>
                      {formatDate(leave.fromDate)} – {formatDate(leave.toDate)}
                    </TD>
                    <TD className="max-w-[220px] truncate" title={leave.reason}>
                      {leave.reason}
                    </TD>
                    <TD>
                      {statusBadge(leave.status)}
                      {leave.responseNote && (
                        <p className="mt-1 text-xs text-gray-400">Note: {leave.responseNote}</p>
                      )}
                    </TD>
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
