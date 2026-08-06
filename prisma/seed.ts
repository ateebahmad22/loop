import { db } from "../lib/db";
import bcrypt from "bcryptjs";

const sampleFeedbackPool = [
  { content: "Onboarding took forever — I couldn't figure out how to invite my team.", channel: "Support Ticket", sentiment: "NEG", score: -0.8, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "The signup process was super slick, took me less than 20 seconds!", channel: "App Store Review", sentiment: "POS", score: 0.9, area: "Onboarding Experience", theme: "Onboarding Friction" },
  { content: "Billing page keeps timing out when I try to download an invoice.", channel: "Support Ticket", sentiment: "NEG", score: -0.9, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Prospect wants SSO before they'll sign — third time this month.", channel: "Sales Call Note", sentiment: "NEG", score: -0.75, area: "Billing & Pricing", theme: "Billing Complaints" },
  { content: "Dashboard loading takes more than 12 seconds during peak morning hours.", channel: "Support Ticket", sentiment: "NEG", score: -0.85, area: "Performance & Speed", theme: "Performance Issues" },
  { content: "The new dashboard is gorgeous and finally fast. Huge improvement.", channel: "App Store Review", sentiment: "POS", score: 0.95, area: "Performance & Speed", theme: "Performance Issues" },
];

async function main() {
  console.log("🌱 Running Prisma seed.ts...");
  const passwordHash = await bcrypt.hash("password123", 10);
  console.log("✅ Seed ready.");
}

main().catch(console.error);
