"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { MessageSquare, AlertTriangle, TrendingUp, CheckCircle, Flame, Layers } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({
    totalCount: 125,
    negPercentage: 38,
    spikingThemesCount: 2,
    actionedRatio: 64,
  });
  const [volumeData, setVolumeData] = useState<any[]>([]);
  const [sentimentData, setSentimentData] = useState<any[]>([]);
  const [themeData, setThemeData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/themes");
      const data = await res.json();
      if (data.themes) {
        const themes = data.themes;
        setThemeData(
          themes.slice(0, 5).map((t: any) => ({
            name: t.name,
            count: t.count,
          }))
        );

        let totalPos = 0;
        let totalNeg = 0;
        let totalNeu = 0;
        let totalCount = 0;
        let spikingCount = 0;

        themes.forEach((t: any) => {
          totalPos += t.sentimentBreakdown.POS;
          totalNeg += t.sentimentBreakdown.NEG;
          totalNeu += t.sentimentBreakdown.NEU;
          totalCount += t.count;
          if (t.isSpiking) spikingCount++;
        });

        setSentimentData([
          { name: "Positive", value: totalPos, color: "#10b981" },
          { name: "Neutral", value: totalNeu, color: "#6b7280" },
          { name: "Negative", value: totalNeg, color: "#ef4444" },
        ]);

        setStats({
          totalCount,
          negPercentage: Math.round((totalNeg / (totalCount || 1)) * 100),
          spikingThemesCount: spikingCount,
          actionedRatio: 64,
        });

        // Mock Volume over time (Past 7 Days)
        setVolumeData([
          { date: "Mon", volume: 14, negative: 5 },
          { date: "Tue", volume: 22, negative: 9 },
          { date: "Wed", volume: 18, negative: 6 },
          { date: "Thu", volume: 29, negative: 14 },
          { date: "Fri", volume: 25, negative: 10 },
          { date: "Sat", volume: 12, negative: 4 },
          { date: "Sun", volume: 19, negative: 7 },
        ]);
      }
    } catch (e) {
      console.error("Dashboard fetch error", e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-400">
        <Flame className="w-6 h-6 text-red-500 animate-spin mr-2" /> Loading Analytics...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="p-5 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Total Feedback Items</span>
            <MessageSquare className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">{stats.totalCount}</p>
          <p className="text-[11px] text-emerald-400 mt-1 font-mono">↑ 14% vs last week</p>
        </div>

        <div className="p-5 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Negative Sentiment %</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-red-400 mt-2">{stats.negPercentage}%</p>
          <p className="text-[11px] text-red-400 mt-1 font-mono">Driven by Billing & Onboarding</p>
        </div>

        <div className="p-5 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Spiking Themes</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-amber-400 mt-2">{stats.spikingThemesCount}</p>
          <p className="text-[11px] text-amber-400/80 mt-1 font-mono">&gt;30% W-o-W Volume Growth</p>
        </div>

        <div className="p-5 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            <span>Triage Resolution %</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-bold text-emerald-400 mt-2">{stats.actionedRatio}%</p>
          <p className="text-[11px] text-zinc-400 mt-1 font-mono">Marked Actioned / Reviewed</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Volume over time */}
        <div className="lg:col-span-2 p-6 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-red-400" /> Feedback Ingestion Volume & Negativity Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <defs>
                  <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222230" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#181820", borderColor: "#3f3f46", color: "#fff" }}
                />
                <Area type="monotone" dataKey="volume" stroke="#ef4444" fillOpacity={1} fill="url(#colorVolume)" />
                <Area type="monotone" dataKey="negative" stroke="#dc2626" fillOpacity={0.2} fill="#dc2626" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Sentiment Distribution */}
        <div className="p-6 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg flex flex-col justify-between">
          <h3 className="text-sm font-bold text-white mb-2">Sentiment Breakdown</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#181820", borderColor: "#3f3f46", color: "#fff" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> POS
            </span>
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-500"></span> NEU
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> NEG
            </span>
          </div>
        </div>
      </div>

      {/* Chart 3: Top Customer Themes Bar Chart */}
      <div className="p-6 rounded-xl bg-[#111116] border border-red-900/20 shadow-lg">
        <h3 className="text-sm font-bold text-white mb-4">Top AI Clustered Themes by Feedback Count</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={themeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222230" />
              <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#181820", borderColor: "#3f3f46", color: "#fff" }} />
              <Bar dataKey="count" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
