
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import { supabase } from "../../lib/supabase";
import { Plus, BookOpen, Trash2, Loader2 } from "lucide-react";

type Subject = {
  id: string;
  name: string;
  code: string | null;
};

export default function SubjectsClient() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadSubjects() {
    setLoading(true);

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setSubjects(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  async function addSubject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) return;

    setSaving(true);
    setMessage("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setMessage("Please log in to add subjects.");
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("subjects").insert({
      user_id: authData.user.id,
      name: name.trim(),
      code: code.trim() || null,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setName("");
      setCode("");
      setMessage("Subject added successfully!");
      await loadSubjects();
    }

    setSaving(false);
  }

  async function deleteSubject(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subject?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setSubjects((current) =>
        current.filter((subject) => subject.id !== id)
      );
      setMessage("Subject deleted successfully.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            YOUR LEARNING SPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Subjects
          </h1>

          <p className="mt-2 text-gray-500">
            Add and organise your own academic subjects.
          </p>

          <form
            onSubmit={addSubject}
            className="mt-8 rounded-2xl border bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-gray-900">
              Add a New Subject
            </h2>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <input
                className="w-full rounded-lg border p-3"
                placeholder="Subject name (e.g. Physics)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <input
                className="w-full rounded-lg border p-3"
                placeholder="Subject code (optional)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-4 flex items-center gap-2 rounded-lg bg-[#16845b] px-5 py-3 font-semibold text-white hover:bg-[#116b49] disabled:opacity-50"
            >
              <Plus size={18} />
              {saving ? "Saving..." : "Add Subject"}
            </button>
          </form>

          {message && (
            <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
              {message}
            </p>
          )}

          <div className="mt-8">
            <h2 className="text-xl font-bold text-gray-900">
              Your Subjects
            </h2>

            {loading ? (
              <div className="mt-8 flex items-center gap-2 text-gray-500">
                <Loader2 className="animate-spin" />
                Loading subjects...
              </div>
            ) : subjects.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed bg-white p-10 text-center">
                <BookOpen size={40} className="mx-auto text-gray-400" />
                <h3 className="mt-4 font-semibold text-gray-800">
                  No subjects added yet
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Add your first subject using the form above.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="rounded-2xl border bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div className="rounded-xl bg-green-50 p-3 text-green-700">
                        <BookOpen size={24} />
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteSubject(subject.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        aria-label={`Delete ${subject.name}`}
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-gray-900">
                      {subject.name}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {subject.code || "No subject code"}
                    </p>

                    <p className="mt-5 text-sm font-medium text-green-700">
                      Your personal subject
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
