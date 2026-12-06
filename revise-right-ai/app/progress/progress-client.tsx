
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import { supabase } from "@/lib/supabase";

import {
  TrendingUp,
  Clock,
  BookOpen,
  Target,
  Trophy,
  CheckCircle2,
} from "lucide-react";

type SubjectProgress = {
  id: string;
  name: string;
  totalTopics: number;
  completedTopics: number;
  progress: number;
};

const weeklyActivity = [
  { day: "Mon", hours: 2 },
  { day: "Tue", hours: 3 },
  { day: "Wed", hours: 1 },
  { day: "Thu", hours: 4 },
  { day: "Fri", hours: 2 },
  { day: "Sat", hours: 3 },
  { day: "Sun", hours: 1 },
];

export default function ProgressClient() {
  const [goal, setGoal] = useState(20);

  const [subjects, setSubjects] = useState<SubjectProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProgress() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please log in to see your progress.");
        setLoading(false);
        return;
      }

      // Get subjects belonging to the logged-in student.
      const { data: subjectData, error: subjectError } =
        await supabase
          .from("subjects")
          .select("id, name")
          .eq("user_id", user.id);

      if (subjectError) {
        console.error("Subject loading error:", subjectError);
        setError("Could not load your subjects.");
        setLoading(false);
        return;
      }

      if (!subjectData || subjectData.length === 0) {
        setSubjects([]);
        setLoading(false);
        return;
      }

      const subjectIds = subjectData.map((item) => item.id);

      // Get only topic records, not uploaded PDF files.
      const { data: topicData, error: topicError } =
        await supabase
          .from("syllabus_items")
          .select("subject_id, completed")
          .in("subject_id", subjectIds)
          .eq("item_type", "topic");

      if (topicError) {
        console.error("Topic loading error:", topicError);
        setError("Could not load your topic completion data.");
        setLoading(false);
        return;
      }

      // Calculate progress separately for every subject.
      const calculatedSubjects = subjectData.map((subject) => {
        const subjectTopics = (topicData || []).filter(
          (topic) => topic.subject_id === subject.id
        );

        const totalTopics = subjectTopics.length;

        const completedTopics = subjectTopics.filter(
          (topic) => topic.completed === true
        ).length;

        const progress =
          totalTopics > 0
            ? Math.round((completedTopics / totalTopics) * 100)
            : 0;

        return {
          id: subject.id,
          name: subject.name,
          totalTopics,
          completedTopics,
          progress,
        };
      });

      setSubjects(calculatedSubjects);
      setLoading(false);
    }

    loadProgress();
  }, []);

  const totalHours = weeklyActivity.reduce(
    (total, item) => total + item.hours,
    0
  );

  const goalPercentage = Math.min(
    Math.round((totalHours / goal) * 100),
    100
  );

  const totalTopics = subjects.reduce(
    (total, subject) => total + subject.totalTopics,
    0
  );

  const completedTopics = subjects.reduce(
    (total, subject) => total + subject.completedTopics,
    0
  );

  const overallProgress =
    totalTopics > 0
      ? Math.round((completedTopics / totalTopics) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            YOUR LEARNING JOURNEY
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Progress
          </h1>

          <p className="mt-2 text-gray-500">
            Track your learning and celebrate your achievements.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Clock size={23} />
                </div>
                <TrendingUp className="text-green-600" size={20} />
              </div>
              <p className="mt-5 text-sm text-gray-500">Study Hours</p>
              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                {totalHours} hrs
              </h2>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="w-fit rounded-xl bg-green-100 p-3 text-green-700">
                <BookOpen size={23} />
              </div>
              <p className="mt-5 text-sm text-gray-500">Subjects</p>
              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                {loading ? "..." : subjects.length}
              </h2>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="w-fit rounded-xl bg-purple-100 p-3 text-purple-700">
                <Target size={23} />
              </div>
              <p className="mt-5 text-sm text-gray-500">Quiz Average</p>
              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                78%
              </h2>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="w-fit rounded-xl bg-yellow-100 p-3 text-yellow-700">
                <Trophy size={23} />
              </div>
              <p className="mt-5 text-sm text-gray-500">
                Overall Progress
              </p>
              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                {loading ? "..." : `${overallProgress}%`}
              </h2>
            </div>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="text-lg font-bold text-gray-900">
                Subject-wise Progress
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your preparation across your own subjects.
              </p>

              {loading ? (
                <p className="mt-7 text-sm text-gray-500">
                  Loading your progress...
                </p>
              ) : error ? (
                <p className="mt-7 text-sm text-red-600">
                  {error}
                </p>
              ) : subjects.length === 0 ? (
                <p className="mt-7 text-sm text-gray-500">
                  You have not added any subjects yet. Add subjects in
                  the Subjects section to see your progress here.
                </p>
              ) : (
                <div className="mt-7 space-y-6">
                  {subjects.map((subject) => (
                    <div key={subject.id}>
                      <div className="mb-2 flex justify-between gap-3">
                        <span className="text-sm font-medium text-gray-700">
                          {subject.name}
                        </span>

                        <span className="text-sm font-semibold text-green-700">
                          {subject.progress}%
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-green-600 transition-all"
                          style={{
                            width: `${subject.progress}%`,
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-gray-500">
                        {subject.completedTopics} of{" "}
                        {subject.totalTopics} topics completed
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Target className="text-green-700" size={22} />
                  <h2 className="font-bold text-gray-900">
                    Weekly Study Goal
                  </h2>
                </div>

                <p className="mt-4 text-sm text-gray-500">
                  Set your weekly study target.
                </p>

                <select
                  value={goal}
                  onChange={(e) => setGoal(Number(e.target.value))}
                  className="mt-3 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                >
                  <option value={10}>10 hours per week</option>
                  <option value={15}>15 hours per week</option>
                  <option value={20}>20 hours per week</option>
                  <option value={25}>25 hours per week</option>
                  <option value={30}>30 hours per week</option>
                </select>

                <div className="mt-6 text-center">
                  <p className="text-4xl font-bold text-green-700">
                    {goalPercentage}%
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Weekly goal completed
                  </p>
                </div>

                <div className="mt-4 h-3 rounded-full bg-gray-100">
                  <div
                    className="h-3 rounded-full bg-green-600 transition-all"
                    style={{ width: `${goalPercentage}%` }}
                  />
                </div>

                <p className="mt-3 text-center text-xs text-gray-500">
                  {totalHours} of {goal} study hours
                </p>
              </div>

              <div className="rounded-2xl bg-green-700 p-6 text-white">
                <Trophy size={28} />
                <h2 className="mt-4 text-lg font-bold">
                  Keep Going!
                </h2>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  Every hour you spend learning brings you closer to
                  your goals. Stay consistent!
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Weekly Study Activity
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Sample study hours for each day.
            </p>

            <div className="mt-7 grid grid-cols-7 gap-3">
              {weeklyActivity.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center gap-3"
                >
                  <span className="text-xs font-semibold text-gray-600">
                    {item.hours}h
                  </span>

                  <div className="flex h-32 w-full items-end justify-center rounded-lg bg-gray-50">
                    <div
                      className="w-4/5 rounded-t-lg bg-green-600"
                      style={{
                        height: `${(item.hours / 4) * 100}%`,
                      }}
                    />
                  </div>

                  <span className="text-xs text-gray-500">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-green-700">
              <CheckCircle2 size={18} />
              Keep building your daily study habit!
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
