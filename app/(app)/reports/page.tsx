"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { FileSpreadsheet, Plus, Download, Calendar, Flame, CheckCircle, Quote, Sparkles } from "lucide-react";

export default function ReportsPage() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "ANALYST";

  const [reports, setReports] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [periodDays, setPeriodDays] = useState(30);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("/api/reports");
      const data = await res.json();
      if (data.reports) {
        setReports(data.reports);
        if (data.reports.length > 0) {
          setSelectedReport(data.reports[0]);
        }
      }
    } catch (e) {
      console.error("Reports fetch error", e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days: periodDays }),
      });

      const data = await res.json();
      if (data.success) {
        fetchReports();
      }
    } catch (e) {
      console.error("Report generation error", e);
    } finally {
      setGenerating(false);
    }
  };

  const exportPdf = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-zinc-400">
        <Flame className="w-6 h-6 text-red-500 animate-spin mr-2" /> Loading Voice-of-Customer Reports...
      </div>
    );
  }

  const parsedContent = selectedReport
    ? typeof selectedReport.contentJson === "string"
      ? JSON.parse(selectedReport.contentJson)
      : selectedReport.contentJson
    : null;

  return (
    <div className="space-y-6">
      {/* Top Header & Generation Controls */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/80 via-[#121218] to-[#121218] border border-red-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-red-500" /> Voice of Customer (VoC) Executive Reports
          </h2>
          <p className="text-xs text-zinc-300 mt-1 max-w-xl">
            Synthesizes key themes, sentiment shifts, verbatim quotes, and product recommendations into an executive summary ready for leadership.
          </p>
        </div>

        {userRole !== "VIEWER" && (
          <div className="flex items-center gap-2">
            <select
              value={periodDays}
              onChange={(e) => setPeriodDays(Number(e.target.value))}
              className="px-3 py-2 rounded-lg bg-[#181822] border border-zinc-800 text-xs text-white"
            >
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>

            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" /> {generating ? "Synthesizing AI Report..." : "Generate New Digest"}
            </button>
          </div>
        )}
      </div>

      {/* Grid: Saved Reports + Executive Report Document View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of saved reports */}
        <div className="space-y-3 print:hidden">
          <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Saved Reports ({reports.length})</h3>
          {reports.map((rep) => {
            const isSelected = selectedReport?.id === rep.id;
            return (
              <div
                key={rep.id}
                onClick={() => setSelectedReport(rep)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-[#181824] border-red-500/60 glow-red shadow-lg"
                    : "bg-[#111116] border-zinc-800 hover:border-red-900/40 hover:bg-[#14141d]"
                }`}
              >
                <h4 className="font-bold text-sm text-white">{rep.title}</h4>
                <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-red-400" /> {new Date(rep.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Right Column: Printable Executive Report Document */}
        <div className="lg:col-span-2">
          {selectedReport && parsedContent ? (
            <div className="bg-[#111116] border border-red-900/30 rounded-2xl p-8 shadow-2xl space-y-6 print:border-none print:shadow-none print:bg-white print:text-black">
              {/* Document Header */}
              <div className="flex items-start justify-between pb-6 border-b border-zinc-800">
                <div>
                  <span className="px-2.5 py-1 rounded bg-red-950 text-red-400 text-[10px] font-mono uppercase tracking-wider font-bold border border-red-800/40">
                    EXECUTIVE DIGEST
                  </span>
                  <h1 className="text-2xl font-bold text-white mt-2">{parsedContent.title}</h1>
                  <p className="text-xs text-zinc-400 mt-1">Generated by {selectedReport.generatedBy?.name || "LOOP Engine"}</p>
                </div>

                <button
                  onClick={exportPdf}
                  className="px-3.5 py-2 rounded-lg bg-[#1a1a24] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all print:hidden"
                >
                  <Download className="w-3.5 h-3.5 text-red-400" /> Export PDF
                </button>
              </div>

              {/* Executive Summary */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Executive Summary
                </h3>
                <p className="text-sm text-zinc-200 leading-relaxed p-4 rounded-xl bg-[#161620] border border-zinc-800/80">
                  {parsedContent.executiveSummary}
                </p>
              </div>

              {/* Top Themes & Trends Table */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider">Top Spiking Themes & Trends</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {parsedContent.topTrends?.map((trend: any, i: number) => (
                    <div key={i} className="p-3.5 rounded-lg bg-[#14141d] border border-zinc-800">
                      <p className="text-xs font-bold text-white">{trend.theme}</p>
                      <p className="text-lg font-mono font-bold text-red-400 mt-1">{trend.volume} items</p>
                      <p className="text-[10px] text-emerald-400 font-mono mt-0.5">{trend.trend}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notable Verbatim Quotes */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5" /> Key Verbatim Customer Quotes
                </h3>
                <div className="space-y-2">
                  {parsedContent.verbatimQuotes?.map((quote: string, i: number) => (
                    <div key={i} className="p-3 rounded-lg bg-[#161620] border-l-4 border-red-500 text-xs text-zinc-200 italic">
                      "{quote}"
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Product Action Items */}
              <div className="space-y-3 pt-4 border-t border-zinc-800">
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" /> Recommended Action Plan
                </h3>
                <ul className="space-y-2 text-xs text-zinc-200">
                  {parsedContent.recommendedActions?.map((action: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 p-2.5 rounded bg-[#14141d]">
                      <span className="w-5 h-5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center font-mono font-bold text-[10px]">
                        {i + 1}
                      </span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-zinc-500 bg-[#111116] rounded-xl border border-zinc-800">
              Select a report to view executive digest details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
