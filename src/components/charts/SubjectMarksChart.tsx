"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MarkRecord } from "@/lib/types";

export function SubjectMarksChart({ marks }: { marks: MarkRecord[] }) {
  const subjects = [...new Set(marks.map((mark) => mark.subject))];
  const terms = [...new Set(marks.map((mark) => mark.term))];

  const data = subjects.map((subject) => {
    const row: Record<string, string | number> = { subject };
    terms.forEach((term) => {
      const record = marks.find(
        (mark) => mark.subject === subject && mark.term === term
      );
      row[term] = record ? record.score : 0;
    });
    return row;
  });

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="subject"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {terms.map((term, index) => (
            <Bar
              key={term}
              dataKey={term}
              fill={index % 2 === 0 ? "#6366f1" : "#22d3ee"}
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
