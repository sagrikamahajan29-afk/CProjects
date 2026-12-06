"use client";

import { useState } from "react";
import Sidebar from "../sidebar";
import Header from "../header";
import {
  Brain,
  Send,
  Sparkles,
  BookOpen,
  FileText,
  Lightbulb,
  MessageCircle,
  User,
} from "lucide-react";

export default function AIAssistantClient() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your AI Study Assistant. Ask me anything about your subjects, difficult topics, or exam preparation. Let's make learning easier!",
    },
  ]);

  function sendMessage() {
    if (!question.trim()) return;

    setMessages([
      ...messages,
      { role: "user", text: question },
      {
        role: "assistant",
        text: "Thanks for your question! Your AI assistant interface is ready. Real AI-powered answers will be connected in the next development stage.",
      },
    ]);

    setQuestion("");
  }

  const suggestions = [
    {
      title: "Explain a Topic",
      description: "Understand difficult concepts in simple language.",
      icon: Lightbulb,
      prompt: "Explain a difficult topic in simple language.",
    },
    {
      title: "Make Revision Notes",
      description: "Create short and easy-to-understand notes.",
      icon: FileText,
      prompt: "Help me make revision notes.",
    },
    {
      title: "Practice Questions",
      description: "Prepare questions to test your knowledge.",
      icon: BookOpen,
      prompt: "Give me practice questions for my exam.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <main className="min-h-screen md:ml-64">
        <Header />

        <div className="p-6 md:p-10">
          <p className="text-sm font-semibold text-green-700">
            YOUR PERSONAL LEARNING PARTNER
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            AI Study Assistant
          </h1>

          <p className="mt-2 text-gray-500">
            Ask questions, understand concepts and prepare smarter for exams.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
                  <Brain size={26} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Chat with your AI tutor
                  </h2>
                  <p className="text-xs text-green-700">
                    Your study companion
                  </p>
                </div>
              </div>

              <div className="mt-5 flex min-h-72 flex-col gap-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 ${
                      message.role === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        message.role === "user"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User size={18} />
                      ) : (
                        <Brain size={18} />
                      )}
                    </div>

                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-sm leading-6 ${
                        message.role === "user"
                          ? "bg-green-700 text-white"
                          : "bg-gray-50 text-gray-700"
                      }`}
                    >
                      {message.text}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex gap-2 border-t border-gray-100 pt-5">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  placeholder="Ask your study question..."
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                />

                <button
                  onClick={sendMessage}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-white hover:bg-green-800"
                >
                  <Send size={18} />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl bg-green-700 p-6 text-white">
                <Sparkles size={27} />
                <h2 className="mt-4 text-lg font-bold">
                  Study Smarter with AI
                </h2>
                <p className="mt-2 text-sm leading-6 text-green-100">
                  Get help with difficult concepts, revision and exam preparation.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="font-bold text-gray-900">
                  What can I help you with?
                </h2>

                <div className="mt-4 space-y-4">
                  {suggestions.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.title}
                        onClick={() => setQuestion(item.prompt)}
                        className="flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-green-50"
                      >
                        <div className="rounded-lg bg-green-50 p-2 text-green-700">
                          <Icon size={20} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-gray-500">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <MessageCircle size={19} className="text-green-700" />
                  <p className="text-sm font-semibold text-gray-800">
                    Learning Tip
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Ask questions whenever you don't understand a topic. Learning
                  becomes easier when you understand the basics first.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}