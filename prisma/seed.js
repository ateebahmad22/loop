const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const db = new PrismaClient();

const sampleFeedbackPool = [
  // Onboarding
  { content: "Onboarding took forever — I couldn't figure out how to invite my team.", channel: "Support Ticket", sentiment: "NEG", score: -0.8, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "The signup process was super slick, took me less than 20 seconds!", channel: "App Store Review", sentiment: "POS", score: 0.9, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "New team members get lost in the initial setup wizard.", channel: "NPS Survey", sentiment: "NEG", score: -0.6, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "Prospect abandoned trial because bulk inviting users via SSO isn't documented.", channel: "Sales Call Note", sentiment: "NEG", score: -0.7, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "Great onboarding tooltips, made learning the product effortless.", channel: "Community Post", sentiment: "POS", score: 0.85, area: "Onboarding Experience", theme: "Onboarding Friction" },

  // Billing
  { content: "Billing page keeps timing out when I try to download an invoice.", channel: "Support Ticket", sentiment: "NEG", score: -0.9, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Prospect wants SSO before they'll sign — third time this month.", channel: "Sales Call Note", sentiment: "NEG", score: -0.75, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Got double charged for extra seat licenses this billing cycle.", channel: "Support Ticket", sentiment: "NEG", score: -0.85, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Annual invoice PDF generation fails for accounts over 50 users.", channel: "Support Ticket", sentiment: "NEG", score: -0.7, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Transparent pricing structure is very refreshing compared to competitors.", channel: "Community Post", sentiment: "POS", score: 0.8, area: "Billing & Pricing", theme: "Billing Complaints" },

  // Performance
  { content: "Dashboard loading takes more than 12 seconds during peak morning hours.", channel: "Support Ticket", sentiment: "NEG", score: -0.85, area: "Performance & Speed", theme: "Performance Issues" },
  { content: "The new dashboard is gorgeous and finally fast. Huge improvement.", channel: "App Store Review", sentiment: "POS", score: 0.95, area: "Performance & Speed", theme: "Performance Issues" },
  { content: "App freezes when exporting reports with more than 5,000 feedback rows.", channel: "NPS Survey", sentiment: "NEG", score: -0.7, area: "Performance & Speed", theme: "Performance Issues" },
  { content: "Search filter latency is annoying when looking through historical tickets.", channel: "Support Ticket", sentiment: "NEU", score: -0.3, area: "Performance & Speed", theme: "Performance Issues" },
  { content: "Query execution speed doubled after the latest backend update!", channel: "Community Post", sentiment: "POS", score: 0.9, area: "Performance & Speed", theme: "Performance Issues" },

  // UI / UX
  { content: "Love the new dark mode theme! It's so easy on the eyes during late night triage.", channel: "Community Post", sentiment: "POS", score: 0.9, area: "UI / UX Design", theme: "UI Usability" },
  { content: "It does the job, but the mobile experience needs work.", channel: "NPS Survey", sentiment: "NEU", score: 0.0, area: "UI / UX Design", theme: "UI Usability" },
  { content: "Font size in data tables is slightly too small on 1080p screens.", channel: "App Store Review", sentiment: "NEU", score: -0.1, area: "UI / UX Design", theme: "UI Usability" },
  { content: "Love the new export feature, saved me an hour today.", channel: "Community Post", sentiment: "POS", score: 0.95, area: "UI / UX Design", theme: "UI Usability" },
  { content: "Navigation sidebar auto-collapses unpredictably when resizing browser.", channel: "Support Ticket", sentiment: "NEG", score: -0.5, area: "UI / UX Design", theme: "UI Usability" },

  // Feature Requests
  { content: "Customer requested Slack integration so alerts post directly to #support channel.", channel: "Sales Call Note", sentiment: "NEU", score: 0.2, area: "Product Features", theme: "Feature Requests" },
  { content: "Can we get automated CSV scheduled exports sent via email every Monday?", channel: "Community Post", sentiment: "NEU", score: 0.1, area: "Product Features", theme: "Feature Requests" },
  { content: "Need role permissions customization beyond standard Admin/Analyst/Viewer.", channel: "Sales Call Note", sentiment: "NEU", score: 0.0, area: "Product Features", theme: "Feature Requests" },
  { content: "Please add AI translation for international customer support tickets.", channel: "NPS Survey", sentiment: "POS", score: 0.6, area: "Product Features", theme: "Feature Requests" },
  { content: "Would love a public roadmap widget to share resolved customer themes with users.", channel: "Community Post", sentiment: "POS", score: 0.8, area: "Product Features", theme: "Feature Requests" },
];

function generateEmbedding(text) {
  const vocab = ["onboarding", "invite", "billing", "invoice", "timeout", "slow", "fast", "dashboard", "mobile", "export", "slack", "sso"];
  const lower = text.toLowerCase();
  const vec = vocab.map(term => lower.includes(term) ? 0.8 : 0.05);
  return JSON.stringify(vec);
}

async function main() {
  console.log("🌱 Seeding Project LOOP database...");

  // Clean existing database
  await db.report.deleteMany({});
  await db.embedding.deleteMany({});
  await db.feedbackTheme.deleteMany({});
  await db.feedback.deleteMany({});
  await db.theme.deleteMany({});
  await db.user.deleteMany({});
  await db.workspace.deleteMany({});

  // 1. Create Demo Workspace
  const workspace = await db.workspace.create({
    data: {
      name: "Acme Corp SaaS",
    },
  });

  console.log(`✅ Created Workspace: ${workspace.name} (${workspace.id})`);

  // 2. Create Demo Users (3 Roles)
  const passwordHash = await bcrypt.hash("password123", 10);

  const adminUser = await db.user.create({
    data: {
      name: "Alex Rivera",
      email: "admin@loop.com",
      passwordHash,
      role: "ADMIN",
      workspaceId: workspace.id,
    },
  });

  const analystUser = await db.user.create({
    data: {
      name: "Jordan Chen",
      email: "analyst@loop.com",
      passwordHash,
      role: "ANALYST",
      workspaceId: workspace.id,
    },
  });

  const viewerUser = await db.user.create({
    data: {
      name: "Taylor Vance",
      email: "viewer@loop.com",
      passwordHash,
      role: "VIEWER",
      workspaceId: workspace.id,
    },
  });

  console.log("✅ Created 3 Demo Users:");
  console.log("   - ADMIN:   admin@loop.com   (password123)");
  console.log("   - ANALYST: analyst@loop.com (password123)");
  console.log("   - VIEWER:  viewer@loop.com  (password123)");

  // 3. Create Themes
  const themeMap = {};
  const themesData = [
    { name: "Onboarding Friction", description: "Issues with sign up, team invites, and setup wizards.", color: "#ef4444" },
    { name: "Billing Complaints", description: "Invoices, pricing transparency, and payment gateway issues.", color: "#dc2626" },
    { name: "Performance Issues", description: "Slow load times, timeouts, and report generation freezes.", color: "#b91c1c" },
    { name: "UI Usability", description: "Navigation, dark mode, export buttons, and mobile UI.", color: "#f59e0b" },
    { name: "Feature Requests", description: "Integrations, custom roles, public roadmaps, and AI tools.", color: "#10b981" },
  ];

  for (const t of themesData) {
    const created = await db.theme.create({
      data: {
        name: t.name,
        description: t.description,
        color: t.color,
        workspaceId: workspace.id,
      },
    });
    themeMap[t.name] = created.id;
  }
  console.log(`✅ Created ${Object.keys(themeMap).length} Core Themes`);

  // 4. Generate 125 realistic feedback items across past 30 days
  const channels = ["Support Ticket", "App Store Review", "NPS Survey", "Sales Call Note", "Community Post"];
  const statuses = ["NEW", "REVIEWED", "ACTIONED"];
  const customers = ["Enterprise Client #104", "Pro Tier User", "Free Trial Lead", "Startup Founder", "Ops Lead", "SaaS Admin", "Product Mgr"];

  const now = new Date();
  let feedbackCount = 0;

  for (let i = 0; i < 125; i++) {
    const template = sampleFeedbackPool[i % sampleFeedbackPool.length];
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    const feedback = await db.feedback.create({
      data: {
        content: `${template.content} (Ref #${1000 + i})`,
        channel: template.channel || channels[i % channels.length],
        sourceRef: `REF-${2000 + i}`,
        customerLabel: customers[i % customers.length],
        sentiment: template.sentiment,
        sentimentScore: template.score,
        featureArea: template.area,
        rationale: `Classified under ${template.area} based on key triggers.`,
        status: statuses[i % statuses.length],
        createdAt,
        workspaceId: workspace.id,
      },
    });

    // Link Theme
    const themeId = themeMap[template.theme] || themeMap["Onboarding Friction"];
    if (themeId) {
      await db.feedbackTheme.create({
        data: {
          feedbackId: feedback.id,
          themeId: themeId,
          confidence: 0.92,
        },
      });
    }

    // Link Embedding
    await db.embedding.create({
      data: {
        feedbackId: feedback.id,
        vectorJson: generateEmbedding(template.content),
      },
    });

    feedbackCount++;
  }

  console.log(`✅ Successfully seeded ${feedbackCount} realistic Feedback records!`);

  // 5. Create initial VoC Report
  await db.report.create({
    data: {
      title: "Voice of Customer Digest - Week 31",
      periodStart: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      periodEnd: now,
      workspaceId: workspace.id,
      generatedById: adminUser.id,
      contentJson: JSON.stringify({
        title: "Voice of Customer Digest - Week 31",
        executiveSummary: "Over the last 7 days, onboarding friction and billing invoice timeouts accounted for 42% of all logged support tickets. Action is recommended to optimize invoice PDF downloads.",
        topTrends: [
          { theme: "Billing Complaints", volume: 28, trend: "+45% vs prev period" },
          { theme: "Onboarding Friction", volume: 22, trend: "+12% vs prev period" },
          { theme: "Performance Issues", volume: 18, trend: "-15% vs prev period" },
        ],
        verbatimQuotes: [
          "Billing page keeps timing out when I try to download an invoice.",
          "Onboarding took forever — I couldn't figure out how to invite my team.",
          "Prospect wants SSO before they'll sign — third time this month."
        ],
        recommendedActions: [
          "Deploy hotfix for invoice PDF generation memory overhead.",
          "Add interactive team invitation stepper in onboarding wizard.",
          "Prioritize SAML SSO integration for enterprise accounts."
        ]
      }),
    },
  });

  console.log("✅ Created initial Voice-of-Customer Report");
  console.log("🎉 Seeding complete! Project LOOP is ready.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
