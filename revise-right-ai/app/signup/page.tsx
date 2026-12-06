
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [course, setCourse] = useState("");
  const [branch, setBranch] = useState("");
  const [studyYear, setStudyYear] = useState("");
  const [semester, setSemester] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          college,
          course,
          branch,
          study_year: studyYear,
          semester,
        },
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        "Account created successfully! Check your email if verification is required."
      );
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f8faf9] p-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-[#16845b]">
          Revise Right AI
        </h1>

        <h2 className="mt-6 text-2xl font-semibold">
          Create your account
        </h2>

        <p className="mt-2 text-gray-500">
          Create your personal student learning profile.
        </p>

        <form onSubmit={handleSignup} className="mt-6 space-y-4">
          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border p-3"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border p-3"
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <hr />

          <h3 className="font-semibold text-gray-800">
            Academic Information
          </h3>

          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="College / University"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="Course (B.Tech, BCA, B.Com, etc.)"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="Branch (optional)"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          />

          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="Study year (e.g. 1st Year)"
            value={studyYear}
            onChange={(e) => setStudyYear(e.target.value)}
            required
          />

          <input
            className="w-full rounded-lg border p-3"
            type="text"
            placeholder="Semester (e.g. Semester 1)"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#16845b] p-3 font-semibold text-white hover:bg-[#116b49] disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p className="mt-4 text-center text-sm text-gray-700">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#16845b]">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
