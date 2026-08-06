"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Flame, Lock, Mail, ArrowRight, Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@loop.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  const quickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
  };

  return (
    <div className="min-h-screen bg-[#08080a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Red Ambient Background Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-full max-w-md bg-[#111116] border border-red-900/30 rounded-2xl p-8 shadow-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center mx-auto mb-3 glow-red">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Sign in to LOOP</h1>
          <p className="text-xs text-zinc-400 mt-1">AI Customer-Feedback Intelligence Platform</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#171720] border border-zinc-800 text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                placeholder="name@company.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#171720] border border-zinc-800 text-white text-sm focus:outline-none focus:border-red-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 group"
          >
            {loading ? "Signing in..." : "Continue to Platform"}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Quick Demo Credentials Switcher */}
        <div className="mt-8 pt-6 border-t border-zinc-800/80">
          <p className="text-xs text-zinc-400 text-center font-medium mb-3 flex items-center justify-center gap-1">
            <Shield className="w-3.5 h-3.5 text-red-400" /> Demo Credentials (Click to Select)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => quickLogin("admin@loop.com")}
              className="py-1.5 px-2 rounded-md bg-[#181824] hover:bg-red-950/60 border border-zinc-800 hover:border-red-600/40 text-[11px] text-zinc-300 transition-all font-mono"
            >
              ADMIN
            </button>
            <button
              onClick={() => quickLogin("analyst@loop.com")}
              className="py-1.5 px-2 rounded-md bg-[#181824] hover:bg-red-950/60 border border-zinc-800 hover:border-red-600/40 text-[11px] text-zinc-300 transition-all font-mono"
            >
              ANALYST
            </button>
            <button
              onClick={() => quickLogin("viewer@loop.com")}
              className="py-1.5 px-2 rounded-md bg-[#181824] hover:bg-red-950/60 border border-zinc-800 hover:border-red-600/40 text-[11px] text-zinc-300 transition-all font-mono"
            >
              VIEWER
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Need a new workspace?{" "}
          <Link href="/signup" className="text-red-400 hover:underline font-semibold">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
