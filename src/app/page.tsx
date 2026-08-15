"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, CalendarCheck, ClipboardCheck, FileText, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

const features = [
  {
    icon: CalendarCheck,
    title: "Attendance",
    description: "Students track their attendance, teachers mark it daily.",
  },
  {
    icon: ClipboardCheck,
    title: "Leave & sick requests",
    description: "Students apply, teachers approve or reject with notes.",
  },
  {
    icon: FileText,
    title: "Reports",
    description: "Term-wise marks, percentages and grades for every student.",
  },
  {
    icon: BarChart3,
    title: "Statistics",
    description: "Interactive charts of attendance, marks and leave trends.",
  },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-base font-bold text-gray-900">StudentMS</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Create account</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 lg:py-24">
        <section className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
            Next.js · Firebase · Supabase
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Student Management System
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
            A modern school portal where students track attendance, apply for
            leave, view reports, and teachers manage the roster, approvals and
            statistics — all in one place.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="lg" className="w-full">
                Login with email &amp; password
              </Button>
            </Link>
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full">
                Create an account
              </Button>
            </Link>
          </div>
        </section>

        <section className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-gray-50/60 p-6 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-gray-900">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{feature.description}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-gray-100 py-6">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-gray-400 sm:px-6">
          Student Management System
        </div>
      </footer>
    </div>
  );
}
