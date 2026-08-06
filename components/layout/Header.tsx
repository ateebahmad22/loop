"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";

export default function Header({
  title,
  subtitle,
  onRefresh,
}: {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
}) {
  const [isSimulating, setIsSimulating] = useState(false);

  const triggerChannelSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ simulateChannel: "Support Ticket" }),
      });
      if (res.ok && onRefresh) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <header className="h-16 px-8 border-b border-red-900/20 bg-[#0a0a0e]/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-400 font-normal">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={triggerChannelSimulation}
          disabled={isSimulating}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-800/40 text-red-300 text-xs font-medium transition-all shadow-sm"
        >
          <Sparkles className={`w-3.5 h-3.5 text-red-400 ${isSimulating ? "animate-spin" : ""}`} />
          {isSimulating ? "Simulating Feed..." : "Simulate Channel Feed"}
        </button>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141c] border border-zinc-800 text-[11px] text-zinc-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Engine Active</span>
        </div>
      </div>
    </header>
  );
}
