import { NextResponse } from "next/server";
import { requireAuth, checkRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { classifyFeedback } from "@/lib/ai";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();

    // RBAC Guard
    if (!checkRole(user.role, ["ADMIN", "ANALYST"])) {
      return NextResponse.json({ error: "Forbidden: Viewer cannot edit feedback status" }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();

    const existing = await db.feedback.findFirst({
      where: { id, workspaceId: user.workspaceId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Feedback item not found" }, { status: 404 });
    }

    // Action 1: Status Workflow update
    if (body.status) {
      const updated = await db.feedback.update({
        where: { id },
        data: { status: body.status },
      });
      return NextResponse.json({ success: true, feedback: updated });
    }

    // Action 2: Manual Re-classification
    if (body.reclassify) {
      const existingThemes = await db.theme.findMany({ where: { workspaceId: user.workspaceId } });
      const themeNames = existingThemes.map((t) => t.name);

      const aiResult = await classifyFeedback(existing.content, themeNames);

      const updated = await db.feedback.update({
        where: { id },
        data: {
          sentiment: aiResult.sentiment,
          sentimentScore: aiResult.sentimentScore,
          featureArea: aiResult.featureArea,
          rationale: `Manually re-classified: ${aiResult.rationale}`,
        },
      });

      return NextResponse.json({ success: true, feedback: updated });
    }

    return NextResponse.json({ error: "No valid action provided" }, { status: 400 });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to update feedback" }, { status: 500 });
  }
}
