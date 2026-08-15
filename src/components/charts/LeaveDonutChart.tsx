"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { LeaveRequest } from "@/lib/types";

const COLORS: Record<string, string> = {
  approved: "#10b981",
  pending: "#f59e0b",
  rejected: "#f43f5e",
};

export function LeaveDonutChart({ leaves }: { leaves: LeaveRequest[] }) {
  const counts: Record<string, number> = { approved: 0, pending: 0, rejected: 0 };
  leaves.forEach((leave) => {
    counts[leave.status] += 1;
  });

  const data = Object.entries(counts).map(([name, value]) => ({ name, value }));

  if (data.every((entry) => entry.value === 0)) {
    return <p className="py-12 text-center text-sm text-gray-400">No leave requests yet.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: unknown, name: unknown) => [
              String(value),
              String(name).charAt(0).toUpperCase() + String(name).slice(1),
            ]}
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
