"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AttendanceRecord } from "@/lib/types";

export function AttendanceTrendChart({ records }: { records: AttendanceRecord[] }) {
  const byDate = new Map<string, { present: number; late: number; total: number }>();
  records.forEach((record) => {
    const entry = byDate.get(record.date) ?? { present: 0, late: 0, total: 0 };
    entry.total += 1;
    if (record.status === "present") entry.present += 1;
    if (record.status === "late") entry.late += 1;
    byDate.set(record.date, entry);
  });

  const data = [...byDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, entry]) => ({
      date: new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      rate: entry.total === 0 ? 0 : Math.round(((entry.present + entry.late) / entry.total) * 100),
    }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={false}
            axisLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            formatter={(value: unknown) => [`${String(value)}%`, "Attendance rate"]}
            labelStyle={{ color: "#374151", fontWeight: 600 }}
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }}
          />
          <Area
            type="monotone"
            dataKey="rate"
            stroke="#6366f1"
            strokeWidth={2}
            fill="url(#attendanceGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
