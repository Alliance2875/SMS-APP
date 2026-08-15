import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "gray" | "green" | "red" | "amber" | "blue" | "indigo";

const styles: Record<BadgeVariant, string> = {
  gray: "bg-gray-100 text-gray-700 ring-gray-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
};

export function Badge({
  children,
  variant = "gray",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusBadge(status: string): ReactNode {
  switch (status) {
    case "present":
      return <Badge variant="green">Present</Badge>;
    case "absent":
      return <Badge variant="red">Absent</Badge>;
    case "late":
      return <Badge variant="amber">Late</Badge>;
    case "approved":
      return <Badge variant="green">Approved</Badge>;
    case "rejected":
      return <Badge variant="red">Rejected</Badge>;
    case "pending":
      return <Badge variant="amber">Pending</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
}
