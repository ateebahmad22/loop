import { NextResponse } from "next/server";
import { requireAuth, checkRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateVoCReport } from "@/lib/ai";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();

    const reports = await db.report.findMany({
      where: { workspaceId: user.workspaceId },
      orderBy: { createdAt: "desc" },
      include: {
        generatedBy: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json({ reports });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to fetch reports" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();

    if (!checkRole(user.role, ["ADMIN", "ANALYST"])) {
      return NextResponse.json({ error: "Forbidden: Viewer role cannot generate reports" }, { status: 403 });
    }

    const { days = 30 } = await req.json();
    const periodDays = parseInt(days, 10);

    const periodStart = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
    const periodEnd = new Date();

    const feedbacks = await db.feedback.findMany({
      where: {
        workspaceId: user.workspaceId,
        createdAt: { gte: periodStart },
      },
      include: {
        themes: { include: { theme: true } },
      },
    });

    const totalCount = feedbacks.length;
    const posCount = feedbacks.filter((f) => f.sentiment === "POS").length;
    const negCount = feedbacks.filter((f) => f.sentiment === "NEG").length;
    const neuCount = feedbacks.filter((f) => f.sentiment === "NEU").length;

    // Theme counts
    const themeCounts: { [name: string]: number } = {};
    feedbacks.forEach((f) => {
      f.themes.forEach((ft) => {
        themeCounts[ft.theme.name] = (themeCounts[ft.theme.name] || 0) + 1;
      });
    });

    const topThemes = Object.entries(themeCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topQuotes = feedbacks
      .filter((f) => f.sentiment === "NEG")
      .map((f) => f.content)
      .slice(0, 5);

    // AI Synthesis
    const reportData = await generateVoCReport({
      periodDays,
      totalCount,
      posCount,
      negCount,
      neuCount,
      topThemes,
      topQuotes,
    });

    const report = await db.report.create({
      data: {
        title: reportData.title || `Voice of Customer Report - Last ${periodDays} Days`,
        periodStart,
        periodEnd,
        contentJson: JSON.stringify(reportData),
        workspaceId: user.workspaceId,
        generatedById: user.id,
      },
    });

    return NextResponse.json({ success: true, report });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Report generation failed" }, { status: 500 });
  }
}
