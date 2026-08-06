"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle2, AlertCircle, Menu } from "lucide-react";

export default function Header({
  title,
  subtitle,
  onRefresh,
  onMenuClick,
}: {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  onMenuClick?: () => void;
}) {
  const router = useRouter();
  const [isSimulating, setIsSimulating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const triggerChannelSimulation = async () => {
    setIsSimulating(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ simulateChannel: "Support Ticket" }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusMessage({ type: "error", text: data.error || "Simulation failed" });
      } else {
        setStatusMessage({ type: "success", text: `Simulated ${data.count || 4} new entries!` });
        if (onRefresh) {
          onRefresh();
        } else {
          router.refresh();
          setTimeout(() => {
            window.location.reload();
          }, 800);
        }
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: "Network error during simulation" });
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <header className="h-16 px-4 md:px-8 border-b border-red-900/20 bg-[#0a0a0e]/90 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Button */}
        <button
          onClick={onMenuClick}
          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 md:hidden hover:text-white"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="truncate max-w-[180px] sm:max-w-none">
          <h2 className="text-base sm:text-xl font-bold text-white tracking-tight truncate">{title}</h2>
          {subtitle && <p className="text-[10px] sm:text-xs text-zinc-400 font-normal truncate hidden sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {statusMessage && (
          <div
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono animate-bounce ${
              statusMessage.type === "success"
                ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                : "bg-red-950 text-red-300 border border-red-800"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            )}
            {statusMessage.text}
          </div>
        )}

        <button
          onClick={triggerChannelSimulation}
          disabled={isSimulating}
          className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-800/40 text-red-300 text-xs font-medium transition-all shadow-sm disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 text-red-400 ${isSimulating ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">{isSimulating ? "Simulating Feed..." : "Simulate Channel Feed"}</span>
          <span className="sm:hidden">{isSimulating ? "..." : "Simulate"}</span>
        </button>

        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141c] border border-zinc-800 text-[11px] text-zinc-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Engine Active</span>
        </div>
      </div>
    </header>
  );
}
