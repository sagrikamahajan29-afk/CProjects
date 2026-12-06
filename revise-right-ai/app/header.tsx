
"use client";

import { Bell, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-200 bg-white px-6 md:px-10">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Welcome back!
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Let's make today a productive study day.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 sm:flex">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-40 bg-transparent text-sm outline-none"
          />
        </div>

        <button
          className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-800">
          S
        </div>
      </div>
    </header>
  );
}
