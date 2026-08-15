"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getMarks } from "@/lib/db";
import type { MarkRecord } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { getErrorMessage } from "@/lib/utils";

function gradeLetter(percentage: number): { letter: string; color: string } {
  if (percentage >= 90) return { letter: "A", color: "green" };
  if (percentage >= 80) return { letter: "B", color: "blue" };
  if (percentage >= 70) return { letter: "C", color: "indigo" };
  if (percentage >= 60) return { letter: "D", color: "amber" };
  return { letter: "F", color: "red" };
}

const colorToVariant: Record<string, "green" | "blue" | "indigo" | "amber" | "red"> = {
  green: "green",
  blue: "blue",
  indigo: "indigo",
  amber: "amber",
  red: "red",
};

export function ReportView() {
  const { profile } = useAuth();
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.studentId) return;
    let mounted = true;
    getMarks(profile.studentId)
      .then((data) => {
        if (mounted) setMarks(data);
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

  const terms = useMemo(() => [...new Set(marks.map((m) => m.term))], [marks]);

  function termStats(term: string) {
    const termMarks = marks.filter((mark) => mark.term === term);
    const total = termMarks.reduce((sum, mark) => sum + mark.score, 0);
    const max = termMarks.reduce((sum, mark) => sum + mark.maxScore, 0);
    const percent = max > 0 ? Math.round((total / max) * 100) : 0;
    return { termMarks, total, max, percent };
  }

  if (!profile?.studentId) {
    return (
      <Card>
        <EmptyState
          icon={<FileText className="h-10 w-10" />}
          title="No student profile linked"
          description="Ask a teacher to add you to the student roster so your report can be generated."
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
      {terms.map((term) => {
        const { termMarks, total, max, percent } = termStats(term);
        const grade = gradeLetter(percent);
        return (
          <Card key={term}>
            <CardHeader
              title={`${term} report`}
              subtitle={`Overall ${percent}% · Grade ${grade.letter}`}
              action={<Badge variant={colorToVariant[grade.color]}>{grade.letter}</Badge>}
            />
            <CardContent className="p-0">
              <Table>
                <THead>
                  <TR>
                    <TH>Subject</TH>
                    <TH>Score</TH>
                    <TH>Max</TH>
                    <TH>Percentage</TH>
                  </TR>
                </THead>
                <tbody>
                  {termMarks.map((mark) => (
                    <TR key={mark.id}>
                      <TD className="font-medium text-gray-900">{mark.subject}</TD>
                      <TD>{mark.score}</TD>
                      <TD>{mark.maxScore}</TD>
                      <TD>{mark.maxScore > 0 ? `${Math.round((mark.score / mark.maxScore) * 100)}%` : "—"}</TD>
                    </TR>
                  ))}
                  <TR className="bg-gray-50 font-semibold hover:bg-gray-50">
                    <TD>Total</TD>
                    <TD>{total}</TD>
                    <TD>{max}</TD>
                    <TD>{percent}%</TD>
                  </TR>
                </tbody>
              </Table>
            </CardContent>
          </Card>
        );
      })}

      {terms.length === 0 && (
        <Card>
          <EmptyState
            icon={<GraduationCap className="h-10 w-10" />}
            title="No marks recorded"
            description="Your report will appear here once a teacher records your grades."
          />
        </Card>
      )}

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
    </div>
  );
}
