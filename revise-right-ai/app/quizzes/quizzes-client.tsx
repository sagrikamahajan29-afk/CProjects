
"use client";

import { useEffect, useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import { supabase } from "@/lib/supabase";

import {
  Brain,
  CheckCircle2,
  Circle,
  Trophy,
  RotateCcw,
  ArrowRight,
} from "lucide-react";

type Subject = {
  id: string;
  name: string;
};

type Question = {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  topic: string;
};

type Quiz = {
  title: string;
  questions: Question[];
};

type QuizApiResponse = {
  success?: boolean;
  error?: string;
  quiz?: Quiz;
};

export default function QuizzesClient() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");

  const [difficulty, setDifficulty] = useState("medium");
  const [questionCount, setQuestionCount] = useState("10");

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);

  const [finished, setFinished] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const [bestScore, setBestScore] = useState(0);

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  // Load logged-in student's subjects
  useEffect(() => {
    async function loadSubjects() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          setError("Please log in to access your quizzes.");
          return;
        }

        const { data, error: subjectsError } = await supabase
          .from("subjects")
          .select("id, name")
          .order("created_at", { ascending: false });

        if (subjectsError) {
          throw subjectsError;
        }

        setSubjects(data || []);

        if (data && data.length > 0) {
          setSelectedSubject(data[0].id);
        }
      } catch (err) {
        console.error("Subject loading error:", err);
        setError("Could not load your subjects. Please try again.");
      } finally {
        setLoadingSubjects(false);
      }
    }

    loadSubjects();
  }, []);

  // Load best score for selected subject
  useEffect(() => {
    if (!selectedSubject) {
      setBestScore(0);
      return;
    }

    try {
      const savedScore = localStorage.getItem(
        `revise-right-best-score-${selectedSubject}`
      );

      setBestScore(savedScore ? Number(savedScore) : 0);
    } catch (err) {
      console.error("Best score loading error:", err);
      setBestScore(0);
    }
  }, [selectedSubject]);

  // Generate AI quiz from the student's syllabus
  async function generateQuiz() {
    if (!selectedSubject) {
      setError("Please select a subject first.");
      return;
    }

    setGenerating(true);
    setError("");
    setQuiz(null);

    try {
      // Get login session
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error(
          "Your login session has expired. Please log in again."
        );
      }

      // Send request to quiz API
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          subjectId: selectedSubject,
          difficulty,
          questionCount: Number(questionCount),
        }),
      });

      // Read response safely
      const responseText = await response.text();

      if (!responseText.trim()) {
        throw new Error(
          `The server returned an empty response. HTTP ${response.status}. Check your VS Code terminal.`
        );
      }

      let data: QuizApiResponse;

      try {
        data = JSON.parse(responseText) as QuizApiResponse;
      } catch {
        console.error("Invalid API response:", responseText);

        throw new Error(
          `The server returned an invalid response. HTTP ${response.status}.`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || `Quiz generation failed. HTTP ${response.status}.`
        );
      }

      if (
        !data.success ||
        !data.quiz ||
        !Array.isArray(data.quiz.questions) ||
        data.quiz.questions.length === 0
      ) {
        throw new Error(
          data.error || "No questions were generated. Please try again."
        );
      }

      // Validate questions before displaying them
      for (const question of data.quiz.questions) {
        if (
          typeof question.question !== "string" ||
          !Array.isArray(question.options) ||
          question.options.length !== 4 ||
          typeof question.answer !== "string" ||
          !question.options.includes(question.answer)
        ) {
          throw new Error(
            "The AI generated an incorrectly formatted question. Please try again."
          );
        }
      }

      // Display quiz
      setQuiz(data.quiz);
      setCurrentQuestion(0);
      setSelectedAnswer("");
      setScore(0);
      setFinished(false);
      setShowExplanation(false);

    } catch (err) {
      console.error("Quiz generation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating your quiz."
      );
    } finally {
      setGenerating(false);
    }
  }

  // Check answer and move to next question
  function handleNext() {
    if (!quiz || !selectedAnswer) return;

    const current = quiz.questions[currentQuestion];

    // First click: check the answer
    if (!showExplanation) {
      if (selectedAnswer === current.answer) {
        setScore((previous) => previous + 1);
      }

      setShowExplanation(true);
      return;
    }

    // Move to next question
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setSelectedAnswer("");
      setShowExplanation(false);
      return;
    }

    // Finish quiz
    setFinished(true);

    // Score was already updated when the final answer was checked
    if (score > bestScore) {
      setBestScore(score);

      try {
        localStorage.setItem(
          `revise-right-best-score-${selectedSubject}`,
          String(score)
        );
      } catch (err) {
        console.error("Best score saving error:", err);
      }
    }
  }

  // Restart and generate another quiz
  function restartQuiz() {
    setQuiz(null);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setFinished(false);
    setShowExplanation(false);
    setError("");
  }

  const questions = quiz?.questions || [];
  const current = questions[currentQuestion];

  const progress = !quiz
    ? 0
    : finished
      ? 100
      : ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            TEST YOUR KNOWLEDGE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Quizzes
          </h1>

          <p className="mt-2 text-gray-500">
            Practice questions generated from your own syllabus.
          </p>

          {/* Statistics */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Brain size={24} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Total Questions
                  </p>

                  <p className="text-2xl font-bold text-gray-900">
                    {questions.length || Number(questionCount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-yellow-100 p-3 text-yellow-700">
                  <Trophy size={24} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Best Score
                  </p>

                  <p className="text-2xl font-bold text-gray-900">
                    {bestScore}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quiz generation screen */}
          {!quiz && (
            <div className="mt-8 max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-8">
              <h2 className="text-xl font-bold text-gray-900">
                Generate Your Quiz
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Select a subject and let AI prepare questions from your syllabus.
              </p>

              {loadingSubjects ? (
                <p className="mt-6 text-gray-500">
                  Loading your subjects...
                </p>
              ) : subjects.length === 0 ? (
                <p className="mt-6 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                  You have not added any subjects yet. Please add a subject
                  and syllabus first.
                </p>
              ) : (
                <>
                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Select Subject
                    </label>

                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-800 outline-none focus:border-green-600"
                    >
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Difficulty
                    </label>

                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-800 outline-none focus:border-green-600"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Number of Questions
                    </label>

                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-800 outline-none focus:border-green-600"
                    >
                      <option value="5">5 Questions</option>
                      <option value="10">10 Questions</option>
                      <option value="15">15 Questions</option>
                      <option value="20">20 Questions</option>
                    </select>
                  </div>

                  <button
                    onClick={generateQuiz}
                    disabled={generating || !selectedSubject}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 p-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Brain size={18} />

                    {generating
                      ? "Generating Your Quiz..."
                      : "Generate AI Quiz"}
                  </button>
                </>
              )}

              {generating && (
                <p className="mt-4 text-center text-sm text-gray-500">
                  AI is reading your syllabus and preparing questions.
                  Please wait...
                </p>
              )}

              {error && (
                <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* Active quiz */}
          {quiz && !finished && current && (
            <div className="mt-8 max-w-3xl rounded-2xl bg-white p-6 shadow-sm md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-gray-900">
                  {quiz.title || "Practice Quiz"}
                </h2>

                <span className="text-sm font-medium text-gray-500">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-green-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-green-700">
                {current.topic || "Syllabus Question"}
              </p>

              <h3 className="mt-2 text-xl font-bold text-gray-900">
                {current.question}
              </h3>

              {/* Options */}
              <div className="mt-6 space-y-3">
                {current.options.map((option, index) => {
                  const isCorrect = option === current.answer;
                  const isSelected = selectedAnswer === option;

                  let optionStyle =
                    "border-gray-200 text-gray-700 hover:border-green-400";

                  if (showExplanation && isCorrect) {
                    optionStyle =
                      "border-green-600 bg-green-50 text-green-800";
                  } else if (
                    showExplanation &&
                    isSelected &&
                    !isCorrect
                  ) {
                    optionStyle =
                      "border-red-500 bg-red-50 text-red-800";
                  } else if (isSelected) {
                    optionStyle =
                      "border-green-600 bg-green-50 text-green-800";
                  }

                  return (
                    <button
                      key={`${index}-${option}`}
                      disabled={showExplanation}
                      onClick={() => setSelectedAnswer(option)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition disabled:cursor-default ${optionStyle}`}
                    >
                      {showExplanation && isCorrect ? (
                        <CheckCircle2 className="shrink-0 text-green-600" />
                      ) : isSelected ? (
                        <CheckCircle2 className="shrink-0 text-green-600" />
                      ) : (
                        <Circle className="shrink-0 text-gray-400" />
                      )}

                      <span className="text-sm font-medium">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation */}
              {showExplanation && (
                <div className="mt-5 rounded-xl bg-blue-50 p-4">
                  <p className="font-semibold text-blue-900">
                    {selectedAnswer === current.answer
                      ? "Correct Answer!"
                      : "Incorrect Answer"}
                  </p>

                  <p className="mt-2 text-sm text-blue-800">
                    {current.explanation}
                  </p>
                </div>
              )}

              <button
                onClick={handleNext}
                disabled={!selectedAnswer}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 p-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!showExplanation
                  ? "Check Answer"
                  : currentQuestion === questions.length - 1
                    ? "Finish Quiz"
                    : "Next Question"}

                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Quiz results */}
          {quiz && finished && (
            <div className="mt-8 max-w-3xl rounded-2xl bg-white p-6 text-center shadow-sm md:p-8">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
                <Trophy size={32} />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                Quiz Completed!
              </h2>

              <p className="mt-3 text-gray-500">
                You have successfully completed your quiz.
              </p>

              <p className="mt-6 text-4xl font-bold text-green-700">
                {score}/{questions.length}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Your Score
              </p>

              <button
                onClick={restartQuiz}
                className="mx-auto mt-8 flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
              >
                <RotateCcw size={18} />
                Generate Another Quiz
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
