"use client";

import { useState } from "react";
import { MessageSquareCode, Send, Sparkles, Quote, CheckCircle2, ShieldCheck, Flame } from "lucide-react";

export default function AskLoopPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; sources?: any[] }[]
  >([
    {
      role: "assistant",
      text: "Hello! I am Ask LOOP. Ask me any plain-English question about your customer feedback (e.g. *'What are users saying about onboarding?'* or *'What billing issues were reported this month?'*). I will answer grounded strictly in your actual data.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sampleQuestions = [
    "What are customers saying about onboarding?",
    "Why are users complaining about billing and invoices?",
    "What feature requests came up in sales calls?",
    "How do users feel about the performance and speed?",
  ];

  const handleSend = async (qText?: string) => {
    const q = qText || question;
    if (!q.trim()) return;

    const userMsg = { role: "user" as const, text: q };
    setMessages((prev) => [...prev, userMsg]);
    if (!qText) setQuestion("");
    setLoading(true);

    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });

      const data = await res.json();
      if (data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: data.answer,
            sources: data.sources || [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: "Sorry, I could not process your query against your workspace data.",
          },
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Error communicating with LOOP intelligence engine.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/80 via-[#121218] to-[#121218] border border-red-900/40 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquareCode className="w-6 h-6 text-red-500" /> Ask LOOP Grounded Intelligence
          </h2>
          <p className="text-xs text-zinc-300 mt-1 max-w-xl">
            Ask plain-English questions. LOOP performs semantic vector retrieval over your feedback database and forces AI to answer <strong className="text-red-400">only from real customer evidence</strong>.
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-800 text-[11px] font-mono text-red-300 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-red-400" /> RAG Grounded
        </div>
      </div>

      {/* Suggested Questions Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-zinc-500 font-mono flex-shrink-0">Suggestions:</span>
        {sampleQuestions.map((sq, i) => (
          <button
            key={i}
            onClick={() => handleSend(sq)}
            className="px-3 py-1 rounded-full bg-[#14141c] hover:bg-red-950/80 border border-zinc-800 hover:border-red-600/40 text-zinc-300 transition-all flex-shrink-0"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Chat Messages Container */}
      <div className="bg-[#111116] border border-red-900/20 rounded-2xl p-6 shadow-xl space-y-6 min-h-[420px] flex flex-col justify-between">
        <div className="space-y-6 overflow-y-auto max-h-[500px] pr-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center flex-shrink-0 glow-red">
                  <Flame className="w-4 h-4 text-white" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-xl p-4 text-xs leading-relaxed space-y-3 ${
                  msg.role === "user"
                    ? "bg-red-600 text-white rounded-br-none"
                    : "bg-[#181822] border border-zinc-800 text-zinc-200 rounded-bl-none"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {/* Grounded Citation Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="pt-3 border-t border-zinc-800/80 space-y-2">
                    <p className="text-[11px] font-mono text-red-400 font-semibold flex items-center gap-1">
                      <Quote className="w-3 h-3" /> Grounded Evidence Items ({msg.sources.length}):
                    </p>
                    <div className="space-y-1.5">
                      {msg.sources.map((src: any) => (
                        <div
                          key={src.id}
                          className="p-2 rounded bg-[#101017] border border-zinc-800 text-[11px] text-zinc-300"
                        >
                          <span className="text-red-400 font-mono font-bold mr-1">[{src.channel}]</span>
                          "{src.content}"
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-red-400 font-mono animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin" /> Performing vector retrieval & grounded synthesis...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative pt-4 border-t border-zinc-800"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about your customer feedback..."
            className="w-full pl-4 pr-12 py-3 rounded-xl bg-[#161622] border border-zinc-800 text-sm text-white focus:outline-none focus:border-red-500 transition-colors shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="absolute right-2.5 top-[22px] p-2 rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white transition-all shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
