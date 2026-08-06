"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Papa from "papaparse";
import {
  Search,
  Filter,
  Plus,
  Upload,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  CheckCircle2,
  AlertCircle,
  Clock,
  Flame,
} from "lucide-react";

export default function InboxPage() {
  const { data: session } = useSession();
  const userRole = (session?.user as any)?.role || "ANALYST";

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter States
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("ALL");
  const [sentimentFilter, setSentimentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modals
  const [showSingleModal, setShowSingleModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);

  // Single Form State
  const [singleContent, setSingleContent] = useState("");
  const [singleChannel, setSingleChannel] = useState("Support Ticket");
  const [singleCustomer, setSingleCustomer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CSV Upload State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvProgress, setCsvProgress] = useState("");

  useEffect(() => {
    fetchFeedback();
  }, [page, channelFilter, sentimentFilter, statusFilter]);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "12",
        q: search,
        channel: channelFilter,
        sentiment: sentimentFilter,
        status: statusFilter,
      });

      const res = await fetch(`/api/feedback?${params.toString()}`);
      const data = await res.json();

      if (data.items) {
        setItems(data.items);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      }
    } catch (e) {
      console.error("Inbox fetch error", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchFeedback();
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
        );
      }
    } catch (e) {
      console.error("Status update error", e);
    }
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleContent) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: singleContent,
          channel: singleChannel,
          customerLabel: singleCustomer,
        }),
      });

      if (res.ok) {
        setShowSingleModal(false);
        setSingleContent("");
        setSingleCustomer("");
        fetchFeedback();
      }
    } catch (e) {
      console.error("Ingestion error", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setIsSubmitting(true);
    setCsvProgress("Parsing CSV file...");

    Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        setCsvProgress(`Ingesting and classifying ${results.data.length} rows with AI...`);

        try {
          const res = await fetch("/api/feedback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: results.data }),
          });

          const data = await res.json();
          if (data.success) {
            setCsvProgress(`Successfully imported ${data.imported} items!`);
            setTimeout(() => {
              setShowCsvModal(false);
              setCsvFile(null);
              setCsvProgress("");
              fetchFeedback();
            }, 1000);
          }
        } catch (e) {
          setCsvProgress("CSV upload failed.");
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111116] p-4 rounded-xl border border-red-900/20 shadow-md">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search feedback content, feature areas, or customer tags..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#181822] border border-zinc-800 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
          />
        </form>

        {/* Filters & Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={channelFilter}
            onChange={(e) => {
              setChannelFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-[#181822] border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:border-red-500"
          >
            <option value="ALL">All Channels</option>
            <option value="Support Ticket">Support Ticket</option>
            <option value="App Store Review">App Store Review</option>
            <option value="NPS Survey">NPS Survey</option>
            <option value="Sales Call Note">Sales Call Note</option>
            <option value="Community Post">Community Post</option>
          </select>

          <select
            value={sentimentFilter}
            onChange={(e) => {
              setSentimentFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-[#181822] border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:border-red-500"
          >
            <option value="ALL">All Sentiments</option>
            <option value="POS">Positive</option>
            <option value="NEU">Neutral</option>
            <option value="NEG">Negative</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-[#181822] border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:border-red-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="REVIEWED">REVIEWED</option>
            <option value="ACTIONED">ACTIONED</option>
          </select>

          {userRole !== "VIEWER" && (
            <>
              <button
                onClick={() => setShowSingleModal(true)}
                className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
              >
                <Plus className="w-3.5 h-3.5" /> Single Ingest
              </button>

              <button
                onClick={() => setShowCsvModal(true)}
                className="px-3.5 py-2 rounded-lg bg-[#1c1c28] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Upload className="w-3.5 h-3.5 text-red-400" /> CSV Upload
              </button>
            </>
          )}
        </div>
      </div>

      {/* Feedback Data Table */}
      <div className="bg-[#111116] rounded-xl border border-red-900/20 shadow-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-zinc-400 flex items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-red-500" /> Fetching Feedback Entries...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-zinc-400">
            <Flame className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="font-semibold text-white">No feedback records found</p>
            <p className="text-xs text-zinc-500 mt-1">Try adjusting your search filters or ingesting new items.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#16161f] border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-mono">
                  <th className="p-4">Customer & Channel</th>
                  <th className="p-4">Feedback Content</th>
                  <th className="p-4">Sentiment & Area</th>
                  <th className="p-4">Themes</th>
                  <th className="p-4">Status Triage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#161622] transition-colors">
                    <td className="p-4 whitespace-nowrap">
                      <p className="font-semibold text-white">{item.customerLabel || "Anonymous"}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px]">
                        {item.channel}
                      </span>
                    </td>

                    <td className="p-4 max-w-md">
                      <p className="text-zinc-200 line-clamp-2 leading-relaxed">{item.content}</p>
                      {item.rationale && (
                        <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1 font-mono">
                          <Sparkles className="w-3 h-3 text-red-400 flex-shrink-0" /> {item.rationale}
                        </p>
                      )}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {item.sentiment === "POS" && (
                          <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                            POS ({item.sentimentScore?.toFixed(1)})
                          </span>
                        )}
                        {item.sentiment === "NEU" && (
                          <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-bold">
                            NEU ({item.sentimentScore?.toFixed(1)})
                          </span>
                        )}
                        {item.sentiment === "NEG" && (
                          <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-bold">
                            NEG ({item.sentimentScore?.toFixed(1)})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">{item.featureArea || "General"}</p>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {item.themes?.map((t: any) => (
                          <span
                            key={t.theme.id}
                            className="px-2 py-0.5 rounded bg-red-950/70 border border-red-800/40 text-red-300 text-[10px] flex items-center gap-1"
                          >
                            <Tag className="w-2.5 h-2.5" /> {t.theme.name}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      {userRole === "VIEWER" ? (
                        <span className="px-2.5 py-1 rounded text-xs font-mono bg-zinc-800 text-zinc-300">
                          {item.status}
                        </span>
                      ) : (
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold font-mono focus:outline-none border ${
                            item.status === "ACTIONED"
                              ? "bg-emerald-950 text-emerald-300 border-emerald-800"
                              : item.status === "REVIEWED"
                              ? "bg-amber-950 text-amber-300 border-amber-800"
                              : "bg-red-950 text-red-300 border-red-800"
                          }`}
                        >
                          <option value="NEW">NEW</option>
                          <option value="REVIEWED">REVIEWED</option>
                          <option value="ACTIONED">ACTIONED</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 bg-[#14141d] border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>
            Showing Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong> ({totalCount} total entries)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal 1: Single Ingest */}
      {showSingleModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#121218] border border-red-900/40 rounded-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-red-500" /> Ingest Single Feedback Entry
            </h3>

            <form onSubmit={handleSingleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Feedback Channel</label>
                <select
                  value={singleChannel}
                  onChange={(e) => setSingleChannel(e.target.value)}
                  className="w-full p-2.5 rounded bg-[#181822] border border-zinc-800 text-white"
                >
                  <option value="Support Ticket">Support Ticket</option>
                  <option value="App Store Review">App Store Review</option>
                  <option value="NPS Survey">NPS Survey</option>
                  <option value="Sales Call Note">Sales Call Note</option>
                  <option value="Community Post">Community Post</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Customer Label / Name</label>
                <input
                  type="text"
                  value={singleCustomer}
                  onChange={(e) => setSingleCustomer(e.target.value)}
                  placeholder="e.g. Enterprise Client #402"
                  className="w-full p-2.5 rounded bg-[#181822] border border-zinc-800 text-white"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Verbatim Feedback Content</label>
                <textarea
                  required
                  rows={4}
                  value={singleContent}
                  onChange={(e) => setSingleContent(e.target.value)}
                  placeholder="Paste verbatim customer feedback text..."
                  className="w-full p-2.5 rounded bg-[#181822] border border-zinc-800 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSingleModal(false)}
                  className="px-4 py-2 rounded bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-500"
                >
                  {isSubmitting ? "Classifying with AI..." : "Ingest & Auto-Classify"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: CSV Bulk Upload */}
      {showCsvModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#121218] border border-red-900/40 rounded-xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-red-500" /> CSV Bulk Feedback Importer
            </h3>
            <p className="text-xs text-zinc-400">
              Upload a CSV file containing columns: <code className="text-red-400">content, channel, customer_label</code>. AI will automatically classify sentiment and themes for each row.
            </p>

            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              className="block w-full text-xs text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-red-950 file:text-red-300 hover:file:bg-red-900"
            />

            {csvProgress && <p className="text-xs text-red-400 font-mono animate-pulse">{csvProgress}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCsvModal(false)}
                className="px-4 py-2 rounded bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCsvUpload}
                disabled={!csvFile || isSubmitting}
                className="px-4 py-2 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-500 disabled:opacity-50"
              >
                Start Bulk Ingestion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
