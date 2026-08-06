"use client";

import { useSession } from "next-auth/react";
import { Settings, ShieldCheck, Users, Key, Building, CheckCircle2, Lock } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "ANALYST";
  const workspaceName = (session?.user as any)?.workspaceName || "Acme Corp SaaS";

  const teamMembers = [
    { name: "Alex Rivera", email: "admin@loop.com", role: "ADMIN", status: "Active" },
    { name: "Jordan Chen", email: "analyst@loop.com", role: "ANALYST", status: "Active" },
    { name: "Taylor Vance", email: "viewer@loop.com", role: "VIEWER", status: "Active" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Workspace Overview Header */}
      <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/30 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center glow-red">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{workspaceName}</h2>
            <p className="text-xs text-zinc-400 font-mono">Workspace ID: ws_acme_saas_2026</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-red-950 border border-red-800 text-xs font-mono font-bold text-red-400">
          Role: {userRole}
        </div>
      </div>

      {/* Role-Based Access Control (RBAC) Section */}
      <div className="bg-[#111116] border border-red-900/20 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-red-500" /> Team Members & RBAC Roles
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Role permissions dictate who can ingest feedback, manage triage, or view read-only reports.
            </p>
          </div>
          {userRole === "ADMIN" ? (
            <button className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold">
              + Invite Teammate
            </button>
          ) : (
            <span className="text-[11px] text-zinc-500 font-mono flex items-center gap-1">
              <Lock className="w-3 h-3" /> Admin role required to modify team
            </span>
          )}
        </div>

        <div className="divide-y divide-zinc-800/80">
          {teamMembers.map((member, idx) => (
            <div key={idx} className="py-3.5 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-white">{member.name}</p>
                <p className="text-zinc-400 font-mono text-[11px]">{member.email}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-zinc-800 text-zinc-300 font-mono font-bold">
                  {member.role}
                </span>
                <span className="text-emerald-400 text-[11px] font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {member.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Key Configuration Card */}
      <div className="bg-[#111116] border border-red-900/20 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Key className="w-5 h-5 text-red-500" /> Environment API Keys
        </h3>
        <p className="text-xs text-zinc-400">
          Configure <code className="text-red-400 font-mono">ANTHROPIC_API_KEY</code> in your <code className="text-zinc-200 font-mono">.env</code> file. When set, live Claude 3.5 Sonnet handles classification and Q&A; when omitted, LOOP uses intelligent rule fallback.
        </p>

        <div className="p-4 rounded-xl bg-[#161622] border border-zinc-800 space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-zinc-300">ANTHROPIC_API_KEY:</span>
            <span className="text-emerald-400 font-bold">Configured in .env</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-300">DATABASE_URL:</span>
            <span className="text-zinc-400">SQLite Dev DB (file:./dev.db)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
