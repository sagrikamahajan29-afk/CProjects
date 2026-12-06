
"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";

import Sidebar from "../../sidebar";
import Header from "../../header";
import { supabase } from "../../../lib/supabase";

import {
  BookOpen,
  CheckCircle2,
  Circle,
  FileText,
  Upload,
  Plus,
  Loader2,
  ExternalLink,
} from "lucide-react";

type Subject = {
  id: string;
  name: string;
};

type SyllabusItem = {
  id: string;
  subject_id: string;
  item_type: "topic" | "file";
  unit_name: string | null;
  topic: string | null;
  file_name: string | null;
  file_path: string | null;
  completed: boolean;
};

export default function SyllabusClient() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [items, setItems] = useState<SyllabusItem[]>([]);

  const [unitName, setUnitName] = useState("");
  const [topic, setTopic] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  function showMessage(text: string, type: "success" | "error") {
    setMessage(text);
    setMessageType(type);
  }

  async function loadSubjects() {
    setLoading(true);

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      showMessage("Please log in to view your syllabus.", "error");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("subjects")
      .select("id, name")
      .order("created_at", { ascending: false });

    if (error) {
      showMessage("Could not load subjects: " + error.message, "error");
    } else {
      setSubjects(data || []);

      if (data && data.length > 0) {
        setSelectedId((current) => current || data[0].id);
      }
    }

    setLoading(false);
  }

  async function loadItems(subjectId: string) {
    const { data, error } = await supabase
      .from("syllabus_items")
      .select("*")
      .eq("subject_id", subjectId)
      .order("created_at", { ascending: true });

    if (error) {
      showMessage("Could not load syllabus: " + error.message, "error");
    } else {
      setItems(data || []);
    }
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadItems(selectedId);
    } else {
      setItems([]);
    }
  }, [selectedId]);

  async function addTopic(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedId || !unitName.trim() || !topic.trim()) {
      showMessage("Please enter the unit name and topic.", "error");
      return;
    }

    setSaving(true);
    setMessage("");

    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      showMessage("Please log in first.", "error");
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("syllabus_items").insert({
      user_id: authData.user.id,
      subject_id: selectedId,
      item_type: "topic",
      unit_name: unitName.trim(),
      topic: topic.trim(),
    });

    if (error) {
      showMessage("Could not save topic: " + error.message, "error");
    } else {
      setUnitName("");
      setTopic("");
      showMessage("Topic added successfully!", "success");
      await loadItems(selectedId);
    }

    setSaving(false);
  }

  async function uploadSyllabus(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!selectedId) {
      showMessage("Please select a subject first.", "error");
      e.target.value = "";
      return;
    }

    const allowedExtensions = /\.(pdf|doc|docx|txt)$/i;

    if (!allowedExtensions.test(file.name)) {
      showMessage("Only PDF, DOC, DOCX and TXT files are supported.", "error");
      e.target.value = "";
      return;
    }

    const maxSize = 50 * 1024 * 1024;

    if (file.size > maxSize) {
      showMessage("Your file is larger than 50 MB. Please choose a smaller file.", "error");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("Your login session was not found. Please log in again.");
      }

      const userId = authData.user.id;

      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const filePath =
        `${userId}/${selectedId}/${crypto.randomUUID()}-${safeFileName}`;

      const { data: uploadData, error: uploadError } =
        await supabase.storage
          .from("student-syllabuses")
          .upload(filePath, file, {
            contentType: file.type || "application/octet-stream",
            upsert: false,
          });

      console.log("UPLOAD RESULT:", uploadData);
      console.log("UPLOAD ERROR:", uploadError);

      if (uploadError) {
        throw new Error(
          "Storage upload failed: " + uploadError.message
        );
      }

      const { error: databaseError } = await supabase
        .from("syllabus_items")
        .insert({
          user_id: userId,
          subject_id: selectedId,
          item_type: "file",
          file_name: file.name,
          file_path: filePath,
        });

      if (databaseError) {
        await supabase.storage
          .from("student-syllabuses")
          .remove([filePath]);

        throw new Error(
          "File uploaded, but database saving failed: " +
          databaseError.message
        );
      }

      showMessage("Your syllabus file has been uploaded successfully!", "success");

      await loadItems(selectedId);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown upload error.";

      console.error("SYLLABUS UPLOAD ERROR:", error);

      showMessage(errorMessage, "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function toggleTopic(item: SyllabusItem) {
    const { error } = await supabase
      .from("syllabus_items")
      .update({ completed: !item.completed })
      .eq("id", item.id);

    if (error) {
      showMessage("Could not update progress: " + error.message, "error");
    } else {
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, completed: !entry.completed }
            : entry
        )
      );
    }
  }

  async function openFile(filePath: string) {
    const { data, error } = await supabase.storage
      .from("student-syllabuses")
      .createSignedUrl(filePath, 60);

    if (error || !data) {
      showMessage(
        "Could not open file: " + (error?.message || "Unknown error"),
        "error"
      );
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  const topics = items.filter((item) => item.item_type === "topic");
  const files = items.filter((item) => item.item_type === "file");

  const completedCount = topics.filter((item) => item.completed).length;

  const percentage =
    topics.length > 0
      ? Math.round((completedCount / topics.length) * 100)
      : 0;

  const selectedSubject = subjects.find(
    (subject) => subject.id === selectedId
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            PERSONAL LEARNING SPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Syllabus
          </h1>

          <p className="mt-2 text-gray-500">
            Add your syllabus manually or upload your college document.
          </p>

          {message && (
            <div
              className={`mt-5 rounded-lg p-4 text-sm ${
                messageType === "error"
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-800"
              }`}
            >
              {message}
            </div>
          )}

          {loading ? (
            <div className="mt-10 flex items-center gap-2 text-gray-500">
              <Loader2 className="animate-spin" />
              Loading your subjects...
            </div>
          ) : subjects.length === 0 ? (
            <div className="mt-8 rounded-2xl border bg-white p-8 text-center">
              <BookOpen className="mx-auto text-gray-400" size={40} />
              <h2 className="mt-4 font-bold text-gray-800">
                No subjects found
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Add a subject first on your My Subjects page.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
                <label className="font-bold text-gray-900">
                  Choose Subject
                </label>

                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="mt-3 w-full rounded-lg border p-3 text-gray-700 md:max-w-md"
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-100 p-3 text-green-700">
                      <Plus size={22} />
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-900">
                        Enter Syllabus Manually
                      </h2>
                      <p className="text-sm text-gray-500">
                        Add units and topics one by one.
                      </p>
                    </div>
                  </div>

                  <form onSubmit={addTopic} className="mt-6 space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Unit name
                      </label>

                      <input
                        value={unitName}
                        onChange={(e) => setUnitName(e.target.value)}
                        placeholder="Example: Unit 1 - Introduction"
                        className="mt-2 w-full rounded-lg border p-3"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700">
                        Topic name
                      </label>

                      <input
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Example: Introduction to Data Structures"
                        className="mt-2 w-full rounded-lg border p-3"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                    >
                      <Plus size={18} />
                      {saving ? "Saving..." : "Add Topic"}
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                      <Upload size={22} />
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-900">
                        Upload Syllabus File
                      </h2>
                      <p className="text-sm text-gray-500">
                        Upload your official college syllabus.
                      </p>
                    </div>
                  </div>

                  <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-8 text-center hover:border-green-600 hover:bg-green-50">
                    {uploading ? (
                      <Loader2
                        className="animate-spin text-green-700"
                        size={32}
                      />
                    ) : (
                      <FileText className="text-green-700" size={34} />
                    )}

                    <span className="mt-3 font-semibold text-gray-800">
                      {uploading ? "Uploading..." : "Choose a file"}
                    </span>

                    <span className="mt-2 text-xs text-gray-500">
                      PDF, DOC, DOCX or TXT (Maximum 50 MB)
                    </span>

                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={uploadSyllabus}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <BookOpen className="text-green-700" size={25} />

                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {selectedSubject?.name}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {completedCount} of {topics.length} topics completed
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-between text-sm">
                  <span className="font-medium text-gray-600">
                    Learning progress
                  </span>

                  <span className="font-bold text-green-700">
                    {percentage}%
                  </span>
                </div>

                <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-600 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <h3 className="mt-8 font-bold text-gray-900">
                  Your Topics
                </h3>

                {topics.length === 0 ? (
                  <p className="mt-4 text-sm text-gray-500">
                    No topics added yet. Enter your first topic above.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {topics.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => toggleTopic(item)}
                        className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${
                          item.completed
                            ? "border-green-200 bg-green-50"
                            : "border-gray-100 hover:bg-gray-50"
                        }`}
                      >
                        {item.completed ? (
                          <CheckCircle2
                            className="shrink-0 text-green-600"
                            size={22}
                          />
                        ) : (
                          <Circle
                            className="shrink-0 text-gray-400"
                            size={22}
                          />
                        )}

                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold text-green-700">
                            {item.unit_name}
                          </span>

                          <span className="mt-1 block text-sm text-gray-800">
                            {item.topic}
                          </span>
                        </span>

                        <span className="text-xs text-gray-500">
                          {item.completed ? "Completed" : "Pending"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {files.length > 0 && (
                  <>
                    <h3 className="mt-8 font-bold text-gray-900">
                      Uploaded Syllabus Files
                    </h3>

                    <div className="mt-4 space-y-3">
                      {files.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border p-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <FileText
                              className="shrink-0 text-red-600"
                              size={22}
                            />

                            <span className="truncate text-sm text-gray-700">
                              {item.file_name}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              item.file_path && openFile(item.file_path)
                            }
                            className="flex shrink-0 items-center gap-2 text-sm font-semibold text-green-700"
                          >
                            Open <ExternalLink size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
