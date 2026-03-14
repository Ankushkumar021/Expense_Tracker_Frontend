"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import Navbar from "@/components/Navbar";
import ExpenseList from "@/components/ExpenseList";

export default function ExpensesPage() {
  const router = useRouter();
  const { token, hydrate, _hydrated } = useAuthStore();

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    if (_hydrated && !token) router.push("/login");
  }, [_hydrated, token, router]);

  if (!_hydrated || !token) return null;

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #eef2ff 100%)" }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">Your Expenses</h1>
          <p className="text-slate-500 text-sm">View, search, and manage all your transactions</p>
        </div>
        <div className="card overflow-hidden animate-fade-in-up">
          <ExpenseList />
        </div>
      </div>
    </div>
  );
}
