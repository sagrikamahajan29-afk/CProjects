console.log("GENERATE QUIZ ROUTE FILE LOADED");
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = body.topic;

    if (!topic || typeof topic !== "string") {
      return NextResponse.json(
        { error: "Please enter a topic." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const result = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: `You are an expert engineering teacher.
      
Explain ${topic} in very easy English.

Include:
1. Introduction
2. Definition
3. Detailed explanation
4. Important points
5. Simple examples
6. Exam-ready answer
7. Important exam questions

Make the explanation detailed and beginner-friendly.`,
    });

    return NextResponse.json({
      answer: result.output_text || "No answer generated.",
    });

  } catch (error) {
    console.error("Gemini error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : "Unable to generate answer.",
      },
      { status: 500 }
    );
  }
}
