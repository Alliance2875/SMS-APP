"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { addStudent, getStudents } from "@/lib/db";
import type { Student } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Spinner } from "@/components/ui/Spinner";
import { Table, TD, TH, THead, TR } from "@/components/ui/Table";
import { getErrorMessage } from "@/lib/utils";

const grades = [
  "Grade 10",
  "Grade 11",
  "Grade 12",
];

function StudentForm({
  onDone,
  onAdded,
}: {
  onDone: () => void;
  onAdded: (student: Student) => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState(grades[0]);
  const [section, setSection] = useState("A");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const student = await addStudent({ fullName, email, grade, section, phone });
      onAdded(student);
      onDone();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="student-name"
        name="student-name"
        label="Full name"
        placeholder="e.g. Mary Smith"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
      />
      <Input
        id="student-email"
        name="student-email"
        label="Email"
        type="email"
        placeholder="student@school.edu"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          id="student-grade"
          label="Grade"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          options={grades.map((g) => ({ value: g, label: g }))}
        />
        <Input
          id="student-section"
          name="student-section"
          label="Section"
          value={section}
          onChange={(e) => setSection(e.target.value)}
          maxLength={2}
          required
        />
      </div>
      <Input
        id="student-phone"
        name="student-phone"
        label="Phone (optional)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          <Plus className="h-4 w-4" />
          Add student
        </Button>
      </div>
    </form>
  );
}

export function StudentTable() {
  const [students, setStudents] = useState<Student[]>([]);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    getStudents()
      .then((data) => {
        if (mounted) setStudents(data);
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

  const filtered = students.filter((student) =>
    `${student.fullName} ${student.email} ${student.grade} ${student.section}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <>
      <Card>
        <CardHeader
          title="Student roster"
          subtitle={`${students.length} students enrolled`}
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add student
            </Button>
          }
        />
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              id="student-search"
              name="student-search"
              placeholder="Search students..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Spinner className="h-8 w-8 text-indigo-600" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Users className="h-10 w-10" />}
              title={students.length === 0 ? "No students yet" : "No matches"}
              description={
                students.length === 0
                  ? "Add your first student to get started."
                  : "Try a different search term."
              }
              action={
                students.length === 0 ? (
                  <Button size="sm" onClick={() => setModalOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Add student
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Email</TH>
                  <TH>Grade</TH>
                  <TH>Section</TH>
                  <TH>Phone</TH>
                </TR>
              </THead>
              <tbody>
                {filtered.map((student) => (
                  <TR key={student.id}>
                    <TD className="font-medium text-gray-900">{student.fullName}</TD>
                    <TD>{student.email || "—"}</TD>
                    <TD>{student.grade || "—"}</TD>
                    <TD>{student.section || "—"}</TD>
                    <TD>{student.phone || "—"}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add new student">
        <StudentForm
          onDone={() => setModalOpen(false)}
          onAdded={(student) => setStudents((prev) => [student, ...prev])}
        />
      </Modal>

      {error && <p className="text-center text-sm text-rose-600">{error}</p>}
    </>
  );
}
