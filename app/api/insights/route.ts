import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { searchRelevantFeedback } from "@/lib/search";
import { generateGroundedAnswer } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const { question } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "Question string is required" }, { status: 400 });
    }

    // 1. Perform Semantic Vector Search to get Top 5 relevant items
    const relevantItems = await searchRelevantFeedback(user.workspaceId, question, 5);

    // 2. Generate Grounded AI Answer
    const { answer, citedIds } = await generateGroundedAnswer(question, relevantItems);

    return NextResponse.json({
      answer,
      sources: relevantItems.map((item) => ({
        id: item.id,
        content: item.content,
        channel: item.channel,
        sentiment: item.sentiment,
        customerLabel: item.customerLabel,
        createdAt: item.createdAt,
      })),
      citedIds,
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to answer question" }, { status: 500 });
  }
}
