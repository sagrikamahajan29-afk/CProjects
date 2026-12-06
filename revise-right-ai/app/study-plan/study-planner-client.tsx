
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import { supabase } from "@/lib/supabase";

import {
  CalendarDays,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  BookOpen,
} from "lucide-react";

type Task = {
  id: number;
  title: string;
  subject: string;
  date: string;
  completed: boolean;
};

type Subject = {
  id: string;
  name: string;
};

export default function StudyPlannerClient() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-12-07");

  const [loaded, setLoaded] = useState(false);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [subjectError, setSubjectError] = useState("");

  // Load subjects belonging to the logged-in student
  useEffect(() => {
    async function loadSubjects() {
      setSubjectsLoading(true);
      setSubjectError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setSubjectError("Please log in to see your subjects.");
        setSubjectsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("subjects")
        .select("id, name")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Subject loading error:", error);
        setSubjectError("Could not load your subjects. Please try again.");
        setSubjectsLoading(false);
        return;
      }

      setSubjects(data || []);

      if (data && data.length > 0) {
        setSubject(data[0].name);
      }

      setSubjectsLoading(false);
    }

    loadSubjects();
  }, []);

  // Load saved study tasks
  useEffect(() => {
    const savedTasks = localStorage.getItem("revise-right-tasks");

    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch {
        console.log("Could not load saved tasks.");
      }
    }

    setLoaded(true);
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        "revise-right-tasks",
        JSON.stringify(tasks)
      );
    }
  }, [tasks, loaded]);

  function addTask() {
    if (!title.trim() || !date || !subject) return;

    setTasks((previous) => [
      ...previous,
      {
        id: Date.now(),
        title: title.trim(),
        subject,
        date,
        completed: false,
      },
    ]);

    setTitle("");
  }

  function toggleTask(id: number) {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id: number) {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );
  }

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            PLAN YOUR PREPARATION
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Study Planner
          </h1>

          <p className="mt-2 text-gray-500">
            Organise your daily study tasks and stay consistent.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Plus className="text-green-700" />
                <h2 className="text-lg font-bold text-gray-900">
                  Add Study Task
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Task Name
                  </label>

                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Revise chapter 2"
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Subject
                  </label>

                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={subjectsLoading || subjects.length === 0}
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600 disabled:bg-gray-100"
                  >
                    <option value="">
                      {subjectsLoading
                        ? "Loading subjects..."
                        : "Select your subject"}
                    </option>

                    {subjects.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  {subjectError && (
                    <p className="mt-2 text-sm text-red-600">
                      {subjectError}
                    </p>
                  )}

                  {!subjectsLoading &&
                    !subjectError &&
                    subjects.length === 0 && (
                      <p className="mt-2 text-sm text-gray-500">
                        No subjects found. Please add subjects first.
                      </p>
                    )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Study Date
                  </label>

                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <button
                  onClick={addTask}
                  disabled={!title.trim() || !subject || subjectsLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 p-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={18} />
                  Add Task
                </button>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-2">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">Total Tasks</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {tasks.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="text-sm text-gray-500">
                    Completed Tasks
                  </p>
                  <p className="mt-2 text-3xl font-bold text-green-700">
                    {completedCount}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <CalendarDays className="text-green-700" />
                  <h2 className="text-lg font-bold text-gray-900">
                    My Study Tasks
                  </h2>
                </div>

                <div className="mt-5 space-y-3">
                  {tasks.length === 0 ? (
                    <p className="py-8 text-center text-sm text-gray-500">
                      No tasks yet. Add your first study task!
                    </p>
                  ) : (
                    tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 rounded-xl border border-gray-100 p-4"
                      >
                        <button
                          onClick={() => toggleTask(task.id)}
                          className="shrink-0"
                          aria-label="Toggle task completion"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="text-green-600" />
                          ) : (
                            <Circle className="text-gray-400" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              task.completed
                                ? "text-gray-400 line-through"
                                : "text-gray-800"
                            }`}
                          >
                            {task.title}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <BookOpen size={13} />
                            {task.subject} · {task.date}
                          </p>
                        </div>

                        <button
                          onClick={() => deleteTask(task.id)}
                          className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete task"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
