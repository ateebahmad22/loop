"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Users, Building, CheckCircle2, Lock, Plus, Mail, User as UserIcon, RefreshCw, Trash2 } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id;
  const userRole = (session?.user as any)?.role || "ANALYST";
  const workspaceName = (session?.user as any)?.workspaceName || "Acme Corp SaaS";

  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("ANALYST");
  const [invitePassword, setInvitePassword] = useState("password123");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/members");
      const data = await res.json();
      if (data.members) {
        setMembers(data.members);
      }
    } catch (e) {
      console.error("Failed to fetch members", e);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) return;

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inviteName,
          email: inviteEmail,
          role: inviteRole,
          password: invitePassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to invite member");
      }

      setShowInviteModal(false);
      setInviteName("");
      setInviteEmail("");
      setInviteRole("ANALYST");
      fetchMembers();
    } catch (err: any) {
      setError(err.message || "Failed to add team member");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });

      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
        );
      }
    } catch (e) {
      console.error("Failed to update role", e);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) return;

    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
      }
    } catch (e) {
      console.error("Failed to remove member", e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Workspace Overview Header */}
      <div className="p-6 rounded-2xl bg-[#111116] border border-red-900/30 flex items-center justify-between shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center glow-red">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{workspaceName}</h2>
            <p className="text-xs text-zinc-400 font-mono">Multi-Tenant Isolated Workspace</p>
          </div>
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-red-950 border border-red-800 text-xs font-mono font-bold text-red-400">
          Your Role: {userRole}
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
              Admins can assign roles, invite teammates, or remove members from the workspace.
            </p>
          </div>
          {userRole === "ADMIN" ? (
            <button
              onClick={() => setShowInviteModal(true)}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" /> Invite Teammate
            </button>
          ) : (
            <span className="text-[11px] text-zinc-500 font-mono flex items-center gap-1">
              <Lock className="w-3 h-3" /> Admin role required to manage roles
            </span>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center text-zinc-400 flex items-center justify-center gap-2 text-xs">
            <RefreshCw className="w-4 h-4 animate-spin text-red-500" /> Loading Team Members...
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {members.map((member) => (
              <div key={member.id} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-white flex items-center gap-2">
                    {member.name}
                    {member.id === currentUserId && (
                      <span className="text-[10px] text-red-400 font-mono font-normal">(You)</span>
                    )}
                  </p>
                  <p className="text-zinc-400 font-mono text-[11px]">{member.email}</p>
                </div>

                <div className="flex items-center gap-3">
                  {userRole === "ADMIN" ? (
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.id, e.target.value)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold font-mono focus:outline-none border cursor-pointer ${
                        member.role === "ADMIN"
                          ? "bg-red-950 text-red-300 border-red-800"
                          : member.role === "ANALYST"
                          ? "bg-amber-950 text-amber-300 border-amber-800"
                          : "bg-zinc-800 text-zinc-300 border-zinc-700"
                      }`}
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="ANALYST">ANALYST</option>
                      <option value="VIEWER">VIEWER</option>
                    </select>
                  ) : (
                    <span
                      className={`px-2.5 py-1 rounded font-mono font-bold text-[11px] ${
                        member.role === "ADMIN"
                          ? "bg-red-950 text-red-300 border border-red-800"
                          : member.role === "ANALYST"
                          ? "bg-zinc-800 text-zinc-300"
                          : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                      }`}
                    >
                      {member.role}
                    </span>
                  )}

                  <span className="text-emerald-400 text-[11px] font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>

                  {userRole === "ADMIN" && member.id !== currentUserId && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      title="Remove Member"
                      className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-950/40 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invite Teammate Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#121218] border border-red-900/40 rounded-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-red-500" /> Invite New Teammate
            </h3>
            <p className="text-xs text-zinc-400">
              Assign a role to determine their permissions across feedback ingestion and report generation.
            </p>

            {error && (
              <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/40 text-xs text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleInviteSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full pl-9 pr-3 py-2 rounded bg-[#181822] border border-zinc-800 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="sarah@company.com"
                    className="w-full pl-9 pr-3 py-2 rounded bg-[#181822] border border-zinc-800 text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Assigned Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full p-2 rounded bg-[#181822] border border-zinc-800 text-white focus:outline-none focus:border-red-500"
                >
                  <option value="ANALYST">ANALYST (Ingest & Triage Feedback)</option>
                  <option value="ADMIN">ADMIN (Full Workspace Control)</option>
                  <option value="VIEWER">VIEWER (Read-Only Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Default Password</label>
                <input
                  type="text"
                  value={invitePassword}
                  onChange={(e) => setInvitePassword(e.target.value)}
                  className="w-full p-2 rounded bg-[#181822] border border-zinc-800 text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 rounded bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-500 disabled:opacity-50"
                >
                  {isSubmitting ? "Adding Teammate..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
