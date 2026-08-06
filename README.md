# Project LOOP - AI Customer-Feedback Intelligence Platform

> **"Close the loop on customer feedback."**
> Corporate-grade web application built for the Zidio Internship Web Development Track.

Project LOOP ingests multi-channel customer feedback (support tickets, app-store reviews, survey responses, sales call notes, community posts) and uses AI to auto-classify sentiment, cluster feedback into themes, detect volume spikes, answer plain-English questions via retrieval-grounded Q&A (RAG), and generate executive Voice-of-Customer (VoC) reports.

Designed with a high-end **Red & Black (Crimson Cyber Dark)** visual theme.

---

## 🔑 Demo Credentials Checklist

Use these pre-seeded credentials to test multi-tenant Role-Based Access Control (RBAC):

| Role | Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@loop.com` | `password123` | Full access: Ingestion, status triage, theme management, VoC generation, team RBAC settings |
| **ANALYST** | `analyst@loop.com` | `password123` | Standard access: Single ingestion, CSV bulk upload, simulated feed, status workflow updates |
| **VIEWER** | `viewer@loop.com` | `password123` | Read-only access: View dashboard, inbox, trends, Ask LOOP, and VoC reports |

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS + Custom Red & Black Obsidian Glassmorphism System
- **Database & ORM**: SQLite (default local zero-config, Postgres ready) + Prisma ORM
- **Authentication**: NextAuth.js (Session JWT + RBAC authorization guards)
- **AI Intelligence Engine**: Anthropic Claude API (`claude-3-5-sonnet`) with intelligent rule fallback
- **Search & Retrieval**: Vector Embeddings + Cosine Similarity Semantic Retrieval
- **Analytics & Data Vis**: Recharts (Volume trends, Sentiment breakdown, Theme distribution)

---

## 🚀 Quickstart Local Setup Guide

### 1. Install Dependencies
```bash
cd scratch/loop
npm install
```

### 2. Configure Environment Variables (.env)
Create a `.env` file in the project root:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="loop-secret-super-key-2026-red-black"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Add your Anthropic API Key for live Claude calls
ANTHROPIC_API_KEY=""
```

### 3. Initialize Database & Seed Demo Data
```bash
# Push Prisma schema to SQLite database
npx prisma db push

# Seed 120+ realistic customer feedback entries across 5 channels & 3 demo roles
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🏛️ System Architecture

```
Client (Browser)
   ├── Dashboard (/dashboard) -> Recharts visualizations
   ├── Inbox (/inbox)        -> Paginated feedback table & status workflow
   ├── Trends (/trends)      -> Theme clustering & spike detector
   ├── Ask LOOP (/ask)       -> Grounded RAG chat box
   └── Reports (/reports)    -> VoC report generator & PDF exporter
         │
         ▼
API Layer (Next.js Route Handlers)
   ├── Auth & RBAC Guards (lib/auth.ts)
   ├── AI Classifier & Synthesis (lib/ai.ts)
   └── Semantic Retrieval Engine (lib/search.ts)
         │
         ▼
Prisma ORM & SQLite / PostgreSQL (db.ts)
```
