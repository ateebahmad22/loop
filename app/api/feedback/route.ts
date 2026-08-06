import { NextResponse } from "next/server";
import { requireAuth, checkRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { classifyFeedback } from "@/lib/ai";
import { generateEmbeddingVector } from "@/lib/search";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "15", 10);
    const skip = (page - 1) * limit;

    const q = searchParams.get("q") || "";
    const channel = searchParams.get("channel") || "";
    const sentiment = searchParams.get("sentiment") || "";
    const status = searchParams.get("status") || "";
    const themeId = searchParams.get("themeId") || "";

    const where: any = {
      workspaceId: user.workspaceId,
    };

    if (q) {
      where.OR = [
        { content: { contains: q } },
        { customerLabel: { contains: q } },
        { featureArea: { contains: q } },
      ];
    }

    if (channel && channel !== "ALL") where.channel = channel;
    if (sentiment && sentiment !== "ALL") where.sentiment = sentiment;
    if (status && status !== "ALL") where.status = status;
    if (themeId && themeId !== "ALL") {
      where.themes = {
        some: { themeId },
      };
    }

    const [items, total] = await Promise.all([
      db.feedback.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          themes: {
            include: { theme: true },
          },
        },
      }),
      db.feedback.count({ where }),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Failed to fetch feedback" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();

    // Role Guard: Only ADMIN or ANALYST can ingest feedback
    if (!checkRole(user.role, ["ADMIN", "ANALYST"])) {
      return NextResponse.json({ error: "Forbidden: Viewer role cannot ingest feedback" }, { status: 403 });
    }

    const body = await req.json();

    // Mode 1: Simulated Channel Ingestion
    if (body.simulateChannel) {
      const channelName = body.simulateChannel;
      const simulatedTemplates = [
        { content: `[${channelName}] Users reporting timeout issue on billing invoice download page.`, channel: channelName, label: "Enterprise Support" },
        { content: `[${channelName}] App speed boosted by 40% after latest release, great work team!`, channel: channelName, label: "App Store User" },
        { content: `[${channelName}] Would love dark mode support on mobile apps.`, channel: channelName, label: "NPS Promoter" },
        { content: `[${channelName}] Prospect wants SAML SSO integration before finalizing deal.`, channel: channelName, label: "Sales Lead" },
      ];

      const createdItems = [];
      const existingThemes = await db.theme.findMany({ where: { workspaceId: user.workspaceId } });
      const themeNames = existingThemes.map((t) => t.name);

      for (const item of simulatedTemplates) {
        const aiResult = await classifyFeedback(item.content, themeNames);

        const feedback = await db.feedback.create({
          data: {
            content: item.content,
            channel: item.channel,
            customerLabel: item.label,
            sentiment: aiResult.sentiment,
            sentimentScore: aiResult.sentimentScore,
            featureArea: aiResult.featureArea,
            rationale: aiResult.rationale,
            workspaceId: user.workspaceId,
          },
        });

        // Link/create theme
        let targetTheme = existingThemes.find((t) => aiResult.themes.includes(t.name));
        if (!targetTheme && aiResult.themes[0]) {
          targetTheme = await db.theme.create({
            data: {
              name: aiResult.themes[0],
              description: `AI generated theme for ${aiResult.featureArea}`,
              workspaceId: user.workspaceId,
            },
          });
        }

        if (targetTheme) {
          await db.feedbackTheme.create({
            data: {
              feedbackId: feedback.id,
              themeId: targetTheme.id,
              confidence: 0.9,
            },
          });
        }

        // Store Vector Embedding
        const vector = generateEmbeddingVector(item.content);
        await db.embedding.create({
          data: {
            feedbackId: feedback.id,
            vectorJson: JSON.stringify(vector),
          },
        });

        createdItems.push(feedback);
      }

      return NextResponse.json({ success: true, count: createdItems.length, items: createdItems });
    }

    // Mode 2: CSV Bulk Import
    if (Array.isArray(body.items)) {
      let imported = 0;
      let failed = 0;
      const existingThemes = await db.theme.findMany({ where: { workspaceId: user.workspaceId } });
      const themeNames = existingThemes.map((t) => t.name);

      for (const rawItem of body.items) {
        if (!rawItem.content) {
          failed++;
          continue;
        }

        const aiResult = await classifyFeedback(rawItem.content, themeNames);

        const feedback = await db.feedback.create({
          data: {
            content: rawItem.content,
            channel: rawItem.channel || "CSV Import",
            customerLabel: rawItem.customerLabel || rawItem.customer_label || "Imported Customer",
            sentiment: aiResult.sentiment,
            sentimentScore: aiResult.sentimentScore,
            featureArea: aiResult.featureArea,
            rationale: aiResult.rationale,
            createdAt: rawItem.createdAt ? new Date(rawItem.createdAt) : new Date(),
            workspaceId: user.workspaceId,
          },
        });

        let targetTheme = existingThemes.find((t) => aiResult.themes.includes(t.name));
        if (!targetTheme && aiResult.themes[0]) {
          targetTheme = await db.theme.create({
            data: {
              name: aiResult.themes[0],
              description: `AI generated theme for ${aiResult.featureArea}`,
              workspaceId: user.workspaceId,
            },
          });
        }

        if (targetTheme) {
          await db.feedbackTheme.create({
            data: { feedbackId: feedback.id, themeId: targetTheme.id, confidence: 0.9 },
          });
        }

        const vector = generateEmbeddingVector(rawItem.content);
        await db.embedding.create({
          data: { feedbackId: feedback.id, vectorJson: JSON.stringify(vector) },
        });

        imported++;
      }

      return NextResponse.json({ success: true, imported, failed });
    }

    // Mode 3: Single Entry
    const { content, channel, customerLabel } = body;
    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const existingThemes = await db.theme.findMany({ where: { workspaceId: user.workspaceId } });
    const themeNames = existingThemes.map((t) => t.name);

    const aiResult = await classifyFeedback(content, themeNames);

    const feedback = await db.feedback.create({
      data: {
        content,
        channel: channel || "Manual Entry",
        customerLabel: customerLabel || "Direct Customer",
        sentiment: aiResult.sentiment,
        sentimentScore: aiResult.sentimentScore,
        featureArea: aiResult.featureArea,
        rationale: aiResult.rationale,
        workspaceId: user.workspaceId,
      },
    });

    let targetTheme = existingThemes.find((t) => aiResult.themes.includes(t.name));
    if (!targetTheme && aiResult.themes[0]) {
      targetTheme = await db.theme.create({
        data: {
          name: aiResult.themes[0],
          description: `AI generated theme for ${aiResult.featureArea}`,
          workspaceId: user.workspaceId,
        },
      });
    }

    if (targetTheme) {
      await db.feedbackTheme.create({
        data: { feedbackId: feedback.id, themeId: targetTheme.id, confidence: 0.9 },
      });
    }

    const vector = generateEmbeddingVector(content);
    await db.embedding.create({
      data: { feedbackId: feedback.id, vectorJson: JSON.stringify(vector) },
    });

    return NextResponse.json({ success: true, feedback });
  } catch (err: any) {
    if (err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }
    return NextResponse.json({ error: err.message || "Ingestion failed" }, { status: 500 });
  }
}
