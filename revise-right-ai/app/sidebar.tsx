
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  CalendarDays,
  GraduationCap,
  ChartNoAxesCombined,
  Settings,
  Menu,
  X,
  Brain,
} from "lucide-react";
import { supabase } from "../lib/supabase";
const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "AI Study Assistant", href: "/ai-assistant", icon: Brain },
  { name: "My Subjects", href: "/subjects", icon: BookOpen },
  { name: "Syllabus", href: "/subjects/syllabus", icon: FileText },
  { name: "Quizzes", href: "/quizzes", icon: ClipboardList },
  { name: "Study Planner", href: "/study-plan", icon: CalendarDays },
  { name: "Learning Resources", href: "/learn", icon: GraduationCap },
  { name: "My Progress", href: "/progress", icon: ChartNoAxesCombined },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  async function handleLogout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  window.location.href = "/login";
}

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg border bg-white p-2 shadow-sm md:hidden"
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
              <Brain size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                Revise Right
              </h1>
              <p className="text-xs text-gray-500">AI Study Companion</p>
            </div>
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-green-50 text-green-800"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav> 
      <button
  onClick={handleLogout}
  className="mx-4 mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
>
  Log Out
</button>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-800">
              S
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Student
              </p>
              <p className="text-xs text-gray-500">
                Study smarter
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
