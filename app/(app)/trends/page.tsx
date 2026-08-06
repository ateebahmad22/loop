"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Flame, AlertTriangle, Layers, Quote, ChevronRight, Tag } from "lucide-react";

export default function TrendsPage() {
  const [themes, setThemes] = useState<any[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchThemes();
  }, []);

  const fetchThemes = async () => {
    try {
      const res = await fetch("/api/themes");
      const data = await res.json();
      if (data.themes) {
        setThemes(data.themes);
        if (data.themes.length > 0) {
          setSelectedTheme(data.themes[0]);
        }
      }
    } catch (e) {
      console.error("Trends fetch error", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-400">
        <Flame className="w-6 h-6 text-red-500 animate-spin mr-2" /> Clustering Customer Themes & Analyzing Volume Spikes...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/80 via-[#121218] to-[#121218] border border-red-900/40 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-red-500" /> AI Theme Clustering & Spike Detector
          </h2>
          <p className="text-xs text-zinc-300 mt-1 max-w-2xl">
            LOOP dynamically groups multi-channel feedback into customer themes. Themes with greater than 30% week-over-week volume growth are automatically flagged with a red <span className="text-red-400 font-bold font-mono">SPIKING</span> alert.
          </p>
        </div>
      </div>

      {/* Grid: Theme Cards + Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Theme List */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Clustered Themes ({themes.length})</h3>
          {themes.map((theme) => {
            const isSelected = selectedTheme?.id === theme.id;
            return (
              <div
                key={theme.id}
                onClick={() => setSelectedTheme(theme)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#181824] border-red-500/60 glow-red shadow-lg"
                    : "bg-[#111116] border-zinc-800 hover:border-red-900/40 hover:bg-[#14141d]"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.color || "#ef4444" }}></span>
                    <h4 className="font-bold text-sm text-white">{theme.name}</h4>
                  </div>
                  {theme.isSpiking && (
                    <span className="px-2 py-0.5 rounded bg-red-950 border border-red-800 text-[10px] font-mono font-bold text-red-400 animate-pulse flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> SPIKING
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-400 mt-2 line-clamp-2">{theme.description}</p>

                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">
                    Total Volume: <strong className="text-white">{theme.count}</strong>
                  </span>
                  <span className={theme.growthRate > 0 ? "text-red-400" : "text-emerald-400"}>
                    {theme.growthRate > 0 ? `+${theme.growthRate}%` : `${theme.growthRate}%`} vs prev
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Detailed Drill-Down View */}
        <div className="lg:col-span-2 space-y-4">
          {selectedTheme ? (
            <div className="bg-[#111116] border border-red-900/30 rounded-xl p-6 shadow-xl space-y-6">
              {/* Theme Detail Header */}
              <div className="flex items-start justify-between pb-4 border-b border-zinc-800">
                <div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-red-400" />
                    <h3 className="text-lg font-bold text-white">{selectedTheme.name}</h3>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{selectedTheme.description}</p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-2xl font-bold text-white">{selectedTheme.count}</p>
                  <p className="text-[11px] text-zinc-400">Total Linked Items</p>
                </div>
              </div>

              {/* Sentiment Breakdown Bar */}
              <div>
                <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-2">Sentiment Breakdown in Theme</h4>
                <div className="h-3 rounded-full bg-zinc-800 flex overflow-hidden">
                  <div
                    style={{
                      width: `${(selectedTheme.sentimentBreakdown.POS / (selectedTheme.count || 1)) * 100}%`,
                    }}
                    className="bg-emerald-500 h-full"
                    title="Positive"
                  ></div>
                  <div
                    style={{
                      width: `${(selectedTheme.sentimentBreakdown.NEU / (selectedTheme.count || 1)) * 100}%`,
                    }}
                    className="bg-zinc-500 h-full"
                    title="Neutral"
                  ></div>
                  <div
                    style={{
                      width: `${(selectedTheme.sentimentBreakdown.NEG / (selectedTheme.count || 1)) * 100}%`,
                    }}
                    className="bg-red-500 h-full"
                    title="Negative"
                  ></div>
                </div>
                <div className="flex justify-between text-[11px] font-mono text-zinc-400 mt-1.5">
                  <span className="text-emerald-400">POS: {selectedTheme.sentimentBreakdown.POS}</span>
                  <span className="text-zinc-400">NEU: {selectedTheme.sentimentBreakdown.NEU}</span>
                  <span className="text-red-400">NEG: {selectedTheme.sentimentBreakdown.NEG}</span>
                </div>
              </div>

              {/* Verbatim Feedback Quotes Drill-down */}
              <div>
                <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-red-400" /> Verbatim Feedback Verifications
                </h4>
                <div className="space-y-3">
                  {selectedTheme.items?.map((item: any) => (
                    <div key={item.id} className="p-3.5 rounded-lg bg-[#161620] border border-zinc-800 text-xs space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-red-400 font-semibold">{item.customerLabel || "Customer"}</span>
                        <span className="text-zinc-500">{item.channel}</span>
                      </div>
                      <p className="text-zinc-200 leading-relaxed">"{item.content}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-zinc-500 bg-[#111116] rounded-xl border border-zinc-800">
              Select a theme to inspect underlying feedback items.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
