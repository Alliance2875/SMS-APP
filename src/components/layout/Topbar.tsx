"use client";

import { usePathname } from "next/navigation";
import { Menu, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/student": "Student Overview",
  "/dashboard/student/attendance": "My Attendance",
  "/dashboard/student/leave": "Leave / Sick",
  "/dashboard/student/report": "My Report",
  "/dashboard/student/statistics": "My Statistics",
  "/dashboard/teacher": "Teacher Overview",
  "/dashboard/teacher/attendance": "Mark Attendance",
  "/dashboard/teacher/approvals": "Approve Leave / Sick",
  "/dashboard/teacher/students": "Students",
  "/dashboard/teacher/statistics": "Statistics",
};

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const { demoMode } = useAuth();
  const title = titles[pathname] ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
            <p className="hidden text-xs text-gray-400 sm:block">
              Student Management System
            </p>
          </div>
        </div>
        {demoMode && (
          <Badge variant="indigo" className={cn("items-center gap-1")}>
            <Sparkles className="h-3 w-3" />
            Demo mode
          </Badge>
        )}
      </div>
    </header>
  );
}
