
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import {
  Search,
  Globe,
  ExternalLink,
  BookOpen,
  PlayCircle,
  Sparkles,
  Loader2,
} from "lucide-react";

export default function LearnClient() {
  const [topic, setTopic] = useState("");
  const [searchedTopic, setSearchedTopic] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const currentTopic = topic.trim();

    if (!currentTopic || loading) return;

    setSearchedTopic(currentTopic);
    setAnswer("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/learn", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topic: currentTopic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setAnswer(data.answer || "No answer was generated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to AI. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    searchedTopic + " tutorial for students"
  )}`;

  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(
    searchedTopic + " study notes explanation"
  )}`;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="min-w-0 flex-1 md:ml-64">
        <Header />

        <main className="p-6 md:p-8">
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-3">
              <BookOpen className="text-blue-600" size={30} />
              <h1 className="text-3xl font-bold text-gray-900">
                AI Learning Hub
              </h1>
            </div>

            <p className="text-gray-500">
              Learn any topic with AI-generated explanations and study resources.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              What do you want to learn today?
            </h2>

            <p className="mb-5 text-sm text-gray-500">
              Enter a subject, chapter or topic to get an easy explanation.
            </p>

            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-3.5 text-gray-400"
                  size={20}
                />

                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Example: Operating System - Deadlock"
                  className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Ask AI
                  </>
                )}
              </button>
            </form>
          </div>

          {searchedTopic && (
            <div className="mt-8">
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                Your AI Learning Result
              </h2>

              <p className="mb-6 text-gray-500">
                Topic:{" "}
                <span className="font-semibold text-gray-800">
                  {searchedTopic}
                </span>
              </p>

              {loading && (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                  <Loader2
                    className="mx-auto mb-3 animate-spin text-blue-600"
                    size={36}
                  />
                  <p className="font-medium text-gray-700">
                    Gemini AI is preparing your explanation...
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    Please wait a moment.
                  </p>
                </div>
              )}

              {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                  {error}
                </div>
              )}

              {answer && !loading && (
                <div className="mb-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Sparkles size={24} />
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        AI Explanation
                      </h3>
                      <p className="text-sm text-gray-500">
                        Generated by Gemini AI
                      </p>
                    </div>
                  </div>

                  <div className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
                    {answer}
                  </div>
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <PlayCircle size={26} />
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900">
                    YouTube Video Lectures
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Find video lectures and tutorials for your topic.
                  </p>

                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    Explore YouTube
                    <ExternalLink size={16} />
                  </a>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Globe size={26} />
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900">
                    Google Study Resources
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Discover websites, notes and additional explanations.
                  </p>

                  <a
                    href={googleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Explore Google
                    <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            </div>
          )}

          {!searchedTopic && (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <BookOpen className="mx-auto mb-3 text-gray-400" size={38} />

              <h3 className="font-semibold text-gray-800">
                Your learning journey starts here
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Search for any topic to get an AI-powered explanation.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
