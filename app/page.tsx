import Link from "next/link";
import {
  Flame,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  MessageSquareCode,
  FileSpreadsheet,
  Layers,
  Inbox,
  CheckCircle2,
  Lock,
  Building,
} from "lucide-react";

export const metadata = {
  title: "Project LOOP - AI Customer Feedback Intelligence Platform",
  description: "Turn scattered customer feedback into ranked, evidence-backed product decisions with AI.",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 selection:bg-red-500 selection:text-white relative overflow-x-hidden">
      {/* Red Ambient Background Lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-600/10 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="absolute top-96 right-0 w-[400px] h-[400px] bg-red-900/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Navbar */}
      <header className="h-20 px-6 lg:px-16 border-b border-red-900/20 bg-[#08080a]/80 backdrop-blur-md sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center glow-red">
            <Flame className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-wider text-white flex items-center gap-2">
              LOOP <span className="text-xs px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/40 font-mono">AI</span>
            </h1>
            <p className="text-[10px] text-zinc-400 font-mono tracking-tight">Feedback Intelligence Platform</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-xs font-medium text-zinc-400">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#architecture" className="hover:text-white transition-colors">Architecture</a>
          <a href="#rbac" className="hover:text-white transition-colors">Enterprise RBAC</a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg bg-[#14141c] hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white text-xs font-semibold transition-all shadow-md glow-red"
          >
            Get Started Free
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 lg:px-16 pt-20 pb-16 text-center relative z-10 max-w-5xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/80 border border-red-800/60 text-red-400 text-xs font-mono font-semibold shadow-sm">
          <Sparkles className="w-4 h-4 animate-spin text-red-400" />
          <span>AI Customer-Feedback Intelligence Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
          Turn Scattered Feedback Into <br />
          <span className="bg-gradient-to-r from-red-400 via-red-500 to-rose-600 bg-clip-text text-transparent">
            Ranked, Evidence-Backed Decisions
          </span>
        </h1>

        <p className="text-zinc-400 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
          Support tickets, app store reviews, survey responses, and sales call notes pile up faster than any team can read. Project LOOP ingests multi-channel feedback, uses AI to classify sentiment, cluster emerging themes, detect volume spikes, and answer plain-English questions with grounded RAG retrieval.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-bold text-sm transition-all shadow-xl flex items-center justify-center gap-2.5 group glow-red"
          >
            Create Free Workspace
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#121218] hover:bg-[#181822] border border-red-900/40 text-zinc-200 font-semibold text-sm transition-all flex items-center justify-center gap-2"
          >
            <Building className="w-4 h-4 text-red-400" />
            Explore Demo Workspace
          </Link>
        </div>

        {/* Hero Product Preview Showcase */}
        <div className="pt-10">
          <div className="rounded-2xl border border-red-900/30 bg-[#111116] p-4 sm:p-6 shadow-2xl space-y-4 text-left glass-panel glow-red-lg">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span className="text-xs text-zinc-400 font-mono ml-2">Project LOOP Dashboard Preview</span>
              </div>
              <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[11px] font-mono">
                Engine Active
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#181822] border border-zinc-800">
                <span className="text-zinc-400">Total Feedback</span>
                <p className="text-xl font-bold text-white mt-1">125 Items</p>
              </div>
              <div className="p-3 rounded-lg bg-[#181822] border border-zinc-800">
                <span className="text-zinc-400">Negative Sentiment</span>
                <p className="text-xl font-bold text-red-400 mt-1">38%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#181822] border border-zinc-800">
                <span className="text-zinc-400">Spiking Themes</span>
                <p className="text-xl font-bold text-amber-400 mt-1">2 Spikes</p>
              </div>
              <div className="p-3 rounded-lg bg-[#181822] border border-zinc-800">
                <span className="text-zinc-400">Triage Resolution</span>
                <p className="text-xl font-bold text-emerald-400 mt-1">64%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="px-6 lg:px-16 py-20 bg-[#0c0c10] border-y border-red-900/20">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-bold text-white">Engineered for Product Intelligence</h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Built strictly to corporate-grade specifications with real database isolation, dynamic theme clustering, and grounded RAG Q&A.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <Inbox className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Multi-Channel Ingestion & Triage</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Ingest single comments, upload CSV spreadsheets, or run simulated channel feeds (Support Tickets, App Store Reviews, NPS Surveys, Sales Notes). Full status triage workflow: NEW → REVIEWED → ACTIONED.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Theme Clustering & Spike Detector</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                AI groups feedback into customer themes. Our algorithm automatically detects themes experiencing over 30% week-over-week volume growth with a glowing red <span className="text-red-400 font-mono font-bold">SPIKING</span> alert.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <MessageSquareCode className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Ask LOOP (Grounded RAG Q&A)</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Vector similarity search matches query vectors against PostgreSQL embeddings first, forcing Claude 3.5 to answer strictly from retrieved customer feedback with exact quote citations.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Voice of Customer Digests</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Synthesize 1-click executive VoC reports summarizing top trends, verbatim quotes, and recommended product action plans with built-in PDF export capability.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <Lock className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Multi-Tenant Isolation</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Strict database isolation where every entity carries a workspace ID. Company A can never access or guess records belonging to Company B.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/20 space-y-4 hover:border-red-600/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/40 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-bold text-white">Role-Based Access Control</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Three distinct roles: ADMIN (Full Control & Invites), ANALYST (Ingestion & Triage), and VIEWER (Read-Only access), enforced server-side.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="px-6 lg:px-16 py-20 text-center relative z-10 max-w-4xl mx-auto space-y-6">
        <h2 className="text-3xl font-bold text-white">Ready to Close the Loop on Customer Feedback?</h2>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto">
          Start analyzing customer sentiment and emerging themes in minutes.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-bold text-sm transition-all shadow-lg glow-red"
          >
            Create Workspace Account
          </Link>
          <Link
            href="/login"
            className="px-8 py-3 rounded-xl bg-[#121218] hover:bg-[#181822] border border-zinc-800 text-zinc-200 text-sm font-semibold transition-all"
          >
            Sign In
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-16 py-8 border-t border-red-900/20 bg-[#060608] text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© 2026 Project LOOP — Issued by Zidio Development Web Track.</p>
        <div className="flex items-center gap-6">
          <a href="https://github.com/ateebahmad22/loop" target="_blank" rel="noreferrer" className="hover:text-zinc-300">
            GitHub Repository
          </a>
          <a href="https://loop-phi-seven.vercel.app" target="_blank" rel="noreferrer" className="hover:text-zinc-300">
            Vercel Deployment
          </a>
        </div>
      </footer>
    </div>
  );
}
