"use client";

import { useEffect, useState } from "react";
import { CalendarClock, ClipboardList, Send } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { addLeave, getStudentLeaves } from "@/lib/db";
import type { LeaveRequest, LeaveType } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { statusBadge } from "@/components/ui/Badge";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { Textarea } from "@/components/ui/Textarea";
import { formatDate, getErrorMessage, todayISO } from "@/lib/utils";

const typeLabels: Record<LeaveType, string> = {
  sick: "Sick",
  casual: "Casual",
  other: "Other",
};

export function LeavePanel() {
  const { profile } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [type, setType] = useState<LeaveType>("sick");
  const [fromDate, setFromDate] = useState(todayISO());
  const [toDate, setToDate] = useState(todayISO());
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!profile?.studentId) return;
    let mounted = true;
    getStudentLeaves(profile.studentId)
      .then((data) => {
        if (mounted) setLeaves(data);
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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile?.studentId) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await addLeave({
        studentId: profile.studentId,
        type,
        reason,
        fromDate,
        toDate,
      });
      setMessage("Leave request submitted for approval.");
      setReason("");
      const refreshed = await getStudentLeaves(profile.studentId);
      setLeaves(refreshed);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  if (!profile?.studentId) {
    return (
      <Card>
        <EmptyState
          icon={<CalendarClock className="h-10 w-10" />}
          title="No student profile linked"
          description="Ask a teacher to add you to the student roster so you can apply for leave."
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
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader title="Apply for leave" subtitle="Sick or casual leave request" />
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              id="leave-type"
              label="Leave type"
              value={type}
              onChange={(e) => setType(e.target.value as LeaveType)}
              options={[
                { value: "sick", label: "Sick" },
                { value: "casual", label: "Casual" },
                { value: "other", label: "Other" },
              ]}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="from-date"
                name="from-date"
                label="From"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
              <Input
                id="to-date"
                name="to-date"
                label="To"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>
            <Textarea
              id="reason"
              name="reason"
              label="Reason"
              rows={4}
              placeholder="Explain the reason for your leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
            {error && <p className="text-sm text-rose-600">{error}</p>}
            {message && <p className="text-sm text-emerald-600">{message}</p>}
            <Button type="submit" loading={saving} className="w-full">
              <Send className="h-4 w-4" />
              Submit request
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader title="My requests" subtitle="Status of every leave you applied for" />
        <CardContent className="p-0">
          {leaves.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-10 w-10" />}
              title="No leave requests"
              description="Apply for leave using the form and track it here."
            />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Type</TH>
                  <TH>Dates</TH>
                  <TH>Reason</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <tbody>
                {leaves.map((leave) => (
                  <TR key={leave.id}>
                    <TD className="capitalize">{typeLabels[leave.type]}</TD>
                    <TD>
                      {formatDate(leave.fromDate)} – {formatDate(leave.toDate)}
                    </TD>
                    <TD className="max-w-xs truncate" title={leave.reason}>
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
    </div>
  );
}
