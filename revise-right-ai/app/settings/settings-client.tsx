
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import { User, Bell, Save, CheckCircle2 } from "lucide-react";

type Preferences = {
  name: string;
  email: string;
  studyReminders: boolean;
  quizNotifications: boolean;
  weeklyReports: boolean;
};

const defaultPreferences: Preferences = {
  name: "Student",
  email: "student@example.com",
  studyReminders: true,
  quizNotifications: true,
  weeklyReports: false,
};

export default function SettingsClient() {
  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("revise-right-settings");

    if (stored) {
      try {
        setPreferences({
          ...defaultPreferences,
          ...JSON.parse(stored),
        });
      } catch {
        console.log("Could not load saved settings.");
      }
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        "revise-right-settings",
        JSON.stringify(preferences)
      );
    }
  }, [preferences, loaded]);

  function updatePreference<K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSaved(false);
  }

  function saveSettings() {
    localStorage.setItem(
      "revise-right-settings",
      JSON.stringify(preferences)
    );

    setSaved(true);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            PERSONALISE YOUR EXPERIENCE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Settings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your profile and notification preferences.
          </p>

          <div className="mt-8 max-w-3xl space-y-6">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-100 p-3 text-green-700">
                  <User size={23} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Profile Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Update your basic details.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    value={preferences.name}
                    onChange={(e) =>
                      updatePreference("name", e.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={preferences.email}
                    onChange={(e) =>
                      updatePreference("email", e.target.value)
                    }
                    className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-green-600"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Bell size={23} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Notifications
                  </h2>
                  <p className="text-sm text-gray-500">
                    Choose your notification preferences.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {[
                  {
                    key: "studyReminders" as const,
                    title: "Study Reminders",
                    description:
                      "Reminders about your planned study tasks.",
                  },
                  {
                    key: "quizNotifications" as const,
                    title: "Quiz Notifications",
                    description:
                      "Updates about your quiz practice.",
                  },
                  {
                    key: "weeklyReports" as const,
                    title: "Weekly Reports",
                    description:
                      "A summary of your weekly learning activity.",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences[item.key]}
                      onClick={() =>
                        updatePreference(
                          item.key,
                          !preferences[item.key]
                        )
                      }
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        preferences[item.key]
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                          preferences[item.key]
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={saveSettings}
              className="flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              <Save size={18} />
              Save Settings
            </button>

            {saved && (
              <p className="flex items-center gap-2 text-sm font-medium text-green-700">
                <CheckCircle2 size={18} />
                Your settings have been saved successfully!
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
