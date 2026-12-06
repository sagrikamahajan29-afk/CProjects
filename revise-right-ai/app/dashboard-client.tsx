
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./sidebar";
import Header from "./header";
import { supabase } from "../lib/supabase";
import {
  BookOpen,
  ClipboardList,
  Clock3,
  Target,
  Sparkles,
  FileText,
  CalendarDays,
  Brain,
} from "lucide-react";

export default function DashboardClient() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkLogin() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.replace("/login");
      } else {
        setChecking(false);
      }
    }

    checkLogin();
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking login...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to Revise Right AI
          </h1>

          <p className="mt-2 text-gray-500">
            Your personal AI-powered exam preparation assistant.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Subjects", icon: BookOpen, value: "Explore" },
              { title: "Quizzes", icon: ClipboardList, value: "Practice" },
              { title: "Study Time", icon: Clock3, value: "Track" },
              { title: "Your Goals", icon: Target, value: "Improve" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <item.icon className="mb-4 text-blue-600" size={28} />
                <h2 className="font-semibold text-gray-800">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-gray-500">{item.value}</p>
              </div>
            ))}
          </div>

          <h2 className="mb-4 mt-10 text-2xl font-bold text-gray-900">
            Study Tools
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "AI Learning Hub", icon: Sparkles, path: "/learn" },
              { title: "Syllabus", icon: FileText, path: "/subjects/syllabus" },
{ title: "Study Planner", icon: CalendarDays, path: "/study-plan" },
              { title: "Quizzes", icon: Brain, path: "/quizzes" },
            ].map((item) => (
              <button
                key={item.title}
                onClick={() => router.push(item.path)}
                className="rounded-2xl bg-white p-6 text-left shadow-sm transition hover:shadow-md"
              >
                <item.icon className="mb-4 text-blue-600" size={28} />
                <h3 className="font-semibold text-gray-800">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-blue-600">
                  Explore now →
                </p>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
