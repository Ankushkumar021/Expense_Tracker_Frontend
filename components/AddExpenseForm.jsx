"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { api } from "@/lib/api";
import { FiCheck } from "react-icons/fi";

const CATEGORIES = [
  { label: "🍔 Food", value: "Food" },
  { label: "✈️ Travel", value: "Travel" },
  { label: "🏠 Rent", value: "Rent" },
  { label: "💡 Utilities", value: "Utilities" },
  { label: "🎬 Entertainment", value: "Entertainment" },
  { label: "🛍️ Shopping", value: "Shopping" },
  { label: "📌 Other", value: "Other" },
];

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000, 2000];

export default function AddExpenseForm() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!token) { setError("Session expired. Please login again."); return; }
    if (!amount || Number(amount) <= 0) { setError("Please enter a valid amount"); return; }

    setIsLoading(true);
    try {
      await api.post("/api/expenses", {
        amount: Number(amount),
        category,
        description: description.trim(),
        date,
      });
      setAmount("");
      setCategory("Food");
      setDescription("");
      setSuccess(true);
      setTimeout(() => router.push("/expenses"), 1500);
    } catch (err) {
      setError(err.message || "Failed to add expense");
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
            <FiCheck className="text-emerald-600" size={18} />
          </div>
          <div>
            <p className="text-emerald-800 font-semibold text-sm">Expense added successfully!</p>
            <p className="text-emerald-600 text-xs">Redirecting to expenses...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl animate-fade-in">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Amount */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Amount <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400 pointer-events-none">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(""); }}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
              className="input-field text-2xl font-bold"
              style={{ paddingLeft: '48px', paddingTop: '16px', paddingBottom: '16px' }}
            />
          </div>
          {/* Quick amounts */}
          <div className="flex flex-wrap gap-2 mt-3">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmount(val.toString())}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${Number(amount) === val
                  ? "bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                ₹{val.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">
            Category <span className="text-red-400">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`p-3 rounded-xl border-2 transition-all text-sm font-medium ${category === cat.value
                  ? "border-indigo-400 bg-indigo-50 text-indigo-800 shadow-sm scale-[1.02]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Date <span className="text-red-400">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="input-field"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Description <span className="text-slate-400 font-normal text-xs ml-1">(Optional)</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was this expense for?"
            rows={3}
            maxLength={500}
            className="input-field resize-none"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">{description.length}/500</p>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isLoading || success} className="btn-primary w-full text-base flex items-center justify-center gap-2" style={{ paddingTop: '16px', paddingBottom: '16px' }}>
          {isLoading ? (
            <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Adding...</>
          ) : success ? (
            "✅ Added!"
          ) : (
            "Add Expense"
          )}
        </button>
      </form>
    </div>
  );
}
