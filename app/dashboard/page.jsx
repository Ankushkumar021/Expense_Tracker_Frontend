"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { api } from "@/lib/api";
import Navbar from "@/components/Navbar";
import { FiDollarSign, FiTrendingUp, FiCalendar, FiSend, FiBarChart2 } from "react-icons/fi";

const CATEGORY_COLORS = {
  Food: { bg: "bg-orange-50", text: "text-orange-600", bar: "#f97316" },
  Travel: { bg: "bg-blue-50", text: "text-blue-600", bar: "#3b82f6" },
  Rent: { bg: "bg-violet-50", text: "text-violet-600", bar: "#8b5cf6" },
  Utilities: { bg: "bg-amber-50", text: "text-amber-600", bar: "#f59e0b" },
  Entertainment: { bg: "bg-pink-50", text: "text-pink-600", bar: "#ec4899" },
  Shopping: { bg: "bg-emerald-50", text: "text-emerald-600", bar: "#10b981" },
  Other: { bg: "bg-slate-50", text: "text-slate-600", bar: "#64748b" },
};

export default function DashboardPage() {
  const router = useRouter();
  const { token, user, hydrate, _hydrated } = useAuthStore();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);
  const [userMessage, setUserMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (!_hydrated) return;
    if (!token) { router.push("/login"); return; }
    fetchSummary();
  }, [_hydrated, token, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, aiLoading]);

  const fetchSummary = async () => {
    try {
      const data = await api.get("/api/expenses/summary");
      setSummary(data);
    } catch (err) {
      console.error("Error fetching summary:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userMessage.trim()) return;

    const msg = userMessage;
    setChatMessages((prev) => [...prev, { role: "user", content: msg }]);
    setUserMessage("");
    setAiLoading(true);

    try {
      const data = await api.post("/api/expenses/chat", { message: msg });
      setChatMessages((prev) => [...prev, { role: "ai", content: data.response || "No response." }]);
    } catch {
      setChatMessages((prev) => [...prev, { role: "ai", content: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setAiLoading(false);
    }
  };

  if (!_hydrated || !token) return null;

  const allTimeTotal = summary?.allTime?.total || 0;
  const thisMonthTotal = summary?.thisMonth?.total || 0;
  const lastMonthTotal = summary?.lastMonth?.total || 0;
  const allTimeCount = summary?.allTime?.count || 0;
  const avgExpense = summary?.allTime?.avg || 0;
  const categories = summary?.categories || [];
  const maxCatTotal = categories.length > 0 ? categories[0].total : 1;

  const monthChange = lastMonthTotal > 0
    ? (((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100).toFixed(0)
    : null;

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #eef2ff 100%)" }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">
            Welcome back, {user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-slate-500">Here&apos;s your financial overview</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="shimmer h-32 rounded-2xl" />
            ))}
          </div>
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <div className="stat-card blue animate-fade-in stagger-1">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Spent</span>
                  <div className="p-2 rounded-lg bg-blue-50"><FiDollarSign size={18} className="text-blue-600" /></div>
                </div>
                <div className="text-2xl font-bold text-slate-900">₹{allTimeTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                <p className="text-xs text-slate-400 mt-1">{allTimeCount} transactions</p>
              </div>

              <div className="stat-card green animate-fade-in stagger-2">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">This Month</span>
                  <div className="p-2 rounded-lg bg-emerald-50"><FiCalendar size={18} className="text-emerald-600" /></div>
                </div>
                <div className="text-2xl font-bold text-slate-900">₹{thisMonthTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                {monthChange !== null && (
                  <p className={`text-xs mt-1 font-medium ${Number(monthChange) > 0 ? "text-rose-500" : "text-emerald-500"}`}>
                    {Number(monthChange) > 0 ? "↑" : "↓"} {Math.abs(monthChange)}% vs last month
                  </p>
                )}
              </div>

              <div className="stat-card purple animate-fade-in stagger-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Average</span>
                  <div className="p-2 rounded-lg bg-violet-50"><FiTrendingUp size={18} className="text-violet-600" /></div>
                </div>
                <div className="text-2xl font-bold text-slate-900">₹{avgExpense.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                <p className="text-xs text-slate-400 mt-1">Per transaction</p>
              </div>

              <div className="stat-card amber animate-fade-in stagger-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Last Month</span>
                  <div className="p-2 rounded-lg bg-amber-50"><FiBarChart2 size={18} className="text-amber-600" /></div>
                </div>
                <div className="text-2xl font-bold text-slate-900">₹{lastMonthTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
                <p className="text-xs text-slate-400 mt-1">{summary?.lastMonth?.count || 0} transactions</p>
              </div>
            </div>

            {/* Category Breakdown & Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Breakdown */}
              <div className="card p-6 animate-fade-in stagger-3">
                <h3 className="text-lg font-semibold text-slate-900 mb-5 flex items-center gap-2">
                  <FiBarChart2 className="text-indigo-500" /> Category Breakdown
                </h3>
                {categories.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <p className="text-4xl mb-2">📊</p>
                    <p>No expense data yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {categories.map((cat) => {
                      const color = CATEGORY_COLORS[cat._id] || CATEGORY_COLORS.Other;
                      const pct = ((cat.total / allTimeTotal) * 100).toFixed(1);
                      return (
                        <div key={cat._id}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full`} style={{ background: color.bar }} />
                              <span className="text-sm font-medium text-slate-700">{cat._id}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-sm font-semibold text-slate-900">
                                ₹{cat.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-xs text-slate-400 ml-2">{pct}%</span>
                            </div>
                          </div>
                          <div className="progress-bar">
                            <div
                              className="progress-bar-fill"
                              style={{ width: `${(cat.total / maxCatTotal) * 100}%`, background: color.bar }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* AI Chat */}
              <div className="card overflow-hidden animate-fade-in stagger-4">
                <div className="px-6 py-4" style={{ background: "var(--gradient-dark)" }}>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    🤖 AI Financial Assistant
                  </h3>
                  <p className="text-indigo-200 text-xs mt-0.5">Ask me anything about your expenses</p>
                </div>

                <div className="chat-container">
                  <div className="chat-messages">
                    {chatMessages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-center">
                        <div className="text-4xl mb-3">💬</div>
                        <p className="text-slate-500 text-sm font-medium mb-4">Start a conversation!</p>
                        <div className="space-y-2 text-xs">
                          {["Analyze my spending", "How can I save more?", "Give me budget tips"].map((q) => (
                            <button
                              key={q}
                              onClick={() => setUserMessage(q)}
                              className="block w-full px-4 py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors text-slate-500"
                            >
                              💡 &quot;{q}&quot;
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      chatMessages.map((msg, idx) => (
                        <div key={idx} className={`chat-bubble ${msg.role}`}>
                          {msg.content}
                        </div>
                      ))
                    )}
                    {aiLoading && (
                      <div className="chat-bubble ai">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            {[0, 150, 300].map((d) => (
                              <div key={d} className="w-2 h-2 bg-indigo-400 rounded-full" style={{ animation: `pulse-dot 1.4s infinite ${d}ms` }} />
                            ))}
                          </div>
                          <span className="text-xs text-slate-400">Thinking...</span>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={userMessage}
                        onChange={(e) => setUserMessage(e.target.value)}
                        placeholder="Ask about your expenses..."
                        disabled={aiLoading}
                        className="input-field text-sm"
                        style={{ paddingTop: '10px', paddingBottom: '10px' }}
                      />
                      <button
                        type="submit"
                        disabled={aiLoading || !userMessage.trim()}
                        className="btn-primary flex items-center gap-1.5 text-sm shrink-0"
                        style={{ paddingLeft: '16px', paddingRight: '16px', paddingTop: '10px', paddingBottom: '10px' }}
                      >
                        <FiSend size={14} /> Send
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            {summary?.recentExpenses?.length > 0 && (
              <div className="card mt-6 overflow-hidden animate-fade-in stagger-5">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h3 className="text-lg font-semibold text-slate-900">Recent Transactions</h3>
                </div>
                <div className="divide-y divide-slate-50">
                  {summary.recentExpenses.map((exp) => {
                    const color = CATEGORY_COLORS[exp.category] || CATEGORY_COLORS.Other;
                    return (
                      <div key={exp._id} className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-lg ${color.bg} flex items-center justify-center`}>
                            <span className={`text-sm font-bold ${color.text}`}>{exp.category.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{exp.description || exp.category}</p>
                            <p className="text-xs text-slate-400">{new Date(exp.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</p>
                          </div>
                        </div>
                        <span className="font-semibold text-slate-900 text-sm">₹{exp.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
