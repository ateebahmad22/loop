import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();

    const themes = await db.theme.findMany({
      where: { workspaceId: user.workspaceId },
      include: {
        feedbacks: {
          include: {
            feedback: true,
          },
        },
      },
    });

    const now = new Date();
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Compute Spike Detection and Sentiment Ratios per theme
    const themeStats = themes.map((theme) => {
      const allItems = theme.feedbacks.map((f) => f.feedback);
      const totalCount = allItems.length;

      const recentPeriod = allItems.filter((i) => new Date(i.createdAt) >= sevenDaysAgo).length;
      const previousPeriod = allItems.filter((i) => {
        const d = new Date(i.createdAt);
        return d >= fourteenDaysAgo && d < sevenDaysAgo;
      }).length;

      // Spike calculation (>30% growth)
      const growthRate = previousPeriod > 0 ? ((recentPeriod - previousPeriod) / previousPeriod) * 100 : recentPeriod > 3 ? 50 : 0;
      const isSpiking = growthRate >= 30;

      const posCount = allItems.filter((i) => i.sentiment === "POS").length;
      const negCount = allItems.filter((i) => i.sentiment === "NEG").length;
      const neuCount = allItems.filter((i) => i.sentiment === "NEU").length;

      return {
        id: theme.id,
        name: theme.name,
        description: theme.description,
        color: theme.color,
        count: totalCount,
        recentCount: recentPeriod,
        prevCount: previousPeriod,
        growthRate: Math.round(growthRate),
        isSpiking,
        sentimentBreakdown: { POS: posCount, NEG: negCount, NEU: neuCount },
        items: allItems.slice(0, 8),
      };
    });

    themeStats.sort((a, b) => b.count - a.count);

    return NextResponse.json({ themes: themeStats });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to fetch themes" }, { status: 500 });
  }
}
