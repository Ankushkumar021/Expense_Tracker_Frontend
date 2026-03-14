"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "@/stores/authStore";
import { api } from "@/lib/api";
import { FiTrash2, FiEdit2, FiArrowUp, FiArrowDown, FiSearch, FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

const CATEGORIES = ["Food", "Travel", "Rent", "Utilities", "Entertainment", "Shopping", "Other"];
const CATEGORY_EMOJI = { Food: "🍔", Travel: "✈️", Rent: "🏠", Utilities: "💡", Entertainment: "🎬", Shopping: "🛍️", Other: "📌" };
const PAGE_SIZE = 20;

export default function ExpenseList() {
  const { token } = useAuthStore();
  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpenseId, setDeletingExpenseId] = useState(null);
  const [editForm, setEditForm] = useState({ amount: "", category: "", description: "", date: "" });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const hasFetchedInitial = useRef(false);

  const page = pagination.page;

  const fetchExpenses = useCallback(async (pageNum = 1, options = {}) => {
    setIsLoading(true);
    try {
      const activeCategory = options.category ?? "all";
      const activeSearch = options.search ?? "";
      const activeStart = options.startDate ?? startDate;
      const activeEnd = options.endDate ?? endDate;
      const params = new URLSearchParams({
        page: String(pageNum),
        limit: String(PAGE_SIZE),
      });

      if (activeCategory !== "all") params.set("category", activeCategory);
      if (activeSearch) params.set("search", activeSearch);
      if (activeStart) params.set("startDate", activeStart);
      if (activeEnd) params.set("endDate", activeEnd);

      const data = await api.get(`/api/expenses?${params.toString()}`);
      const nextPagination = data.pagination || {};

      setExpenses(data.expenses || []);
      setPagination({
        page: nextPagination.page || 1,
        pages: Math.max(nextPagination.pages || 1, 1),
        total: nextPagination.total || 0,
      });
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hasFetchedInitial.current = false;
  }, [token]);

  useEffect(() => {
    if (!token) return;

    const delay = hasFetchedInitial.current ? 300 : 0;
    const timer = setTimeout(() => {
      fetchExpenses(1, { category: filterCategory, search: searchTerm, startDate, endDate });
      hasFetchedInitial.current = true;
    }, delay);

    return () => clearTimeout(timer);
  }, [token, searchTerm, filterCategory, startDate, endDate, fetchExpenses]);

  const handleSort = (field) => {
    setSortBy(field);
    setSortOrder(sortBy === field && sortOrder === "desc" ? "asc" : "desc");
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    let cmp = 0;
    if (sortBy === "date") cmp = new Date(a.date) - new Date(b.date);
    else if (sortBy === "amount") cmp = a.amount - b.amount;
    else if (sortBy === "category") cmp = a.category.localeCompare(b.category);
    return sortOrder === "asc" ? cmp : -cmp;
  });

  const confirmDelete = async () => {
    if (!deletingExpenseId) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/api/expenses/${deletingExpenseId}`);

      const remainingOnPage = Math.max(expenses.length - 1, 0);
      const newTotal = Math.max(pagination.total - 1, 0);
      const newPages = Math.max(Math.ceil(newTotal / PAGE_SIZE), 1);
      const targetPage = remainingOnPage === 0
        ? Math.min(Math.max(page - 1, 1), newPages)
        : Math.min(page, newPages);

      await fetchExpenses(targetPage, { category: filterCategory, search: searchTerm });
      setDeletingExpenseId(null);
    } catch (err) {
      alert(err.message || "Failed to delete");
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (exp) => {
    setEditingExpense(exp);
    const dateFormatted = new Date(exp.date).toISOString().split("T")[0];
    setEditForm({ amount: exp.amount.toString(), category: exp.category, description: exp.description || "", date: dateFormatted });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await api.put(`/api/expenses/${editingExpense._id}`, {
        amount: Number(editForm.amount),
        category: editForm.category,
        description: editForm.description,
        date: editForm.date,
      });

      await fetchExpenses(page, { category: filterCategory, search: searchTerm });
      setEditingExpense(null);
    } catch (err) {
      alert(err.message || "Update failed");
    } finally {
      setEditLoading(false);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <FiArrowDown className="opacity-20" size={12} />;
    return sortOrder === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />;
  };

  const totalFiltered = pagination.total;
  const visiblePages = (() => {
    const maxVisiblePages = 5;
    const totalPages = pagination.pages;

    if (totalPages <= maxVisiblePages) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const halfWindow = Math.floor(maxVisiblePages / 2);
    let startPage = Math.max(page - halfWindow, 1);
    let endPage = startPage + maxVisiblePages - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = endPage - maxVisiblePages + 1;
    }

    return Array.from({ length: endPage - startPage + 1 }, (_, index) => startPage + index);
  })();

  return (
    <div>
      {/* Filters */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-2xl font-bold text-slate-900">₹{expenses.reduce((s, e) => s + e.amount, 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
            <p className="text-xs text-slate-400">{totalFiltered} total transactions</p>
          </div>
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            <input
              type="text"
              placeholder="Search descriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field text-sm"
              style={{ paddingLeft: '44px', paddingTop: '10px', paddingBottom: '10px' }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex flex-wrap gap-2">
            {["all", ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filterCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
              >
                {cat === "all" ? "All" : `${CATEGORY_EMOJI[cat]} ${cat}`}
              </button>
            ))}
          </div>
          <div className="w-px h-6 bg-slate-200 hidden sm:block mx-1"></div>
          <div className="flex gap-2 items-center flex-wrap">
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Dates:</span>
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)} 
              className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" 
              title="Start Date" 
            />
            <span className="text-xs text-slate-400">to</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)} 
              className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50" 
              title="End Date" 
            />
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="p-12 text-center">
          <div className="w-8 h-8 mx-auto border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm mt-3">Loading expenses...</p>
        </div>
      ) : sortedExpenses.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-slate-500 font-medium">No expenses found</p>
          <p className="text-slate-400 text-sm mt-1">{searchTerm || filterCategory !== "all" ? "Try adjusting your filters" : "Start adding expenses to see them here"}</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="cursor-pointer hover:text-slate-900 transition-colors" onClick={() => handleSort("date")}>
                    <div className="flex items-center gap-1">Date <SortIcon field="date" /></div>
                  </th>
                  <th className="cursor-pointer hover:text-slate-900 transition-colors" onClick={() => handleSort("category")}>
                    <div className="flex items-center gap-1">Category <SortIcon field="category" /></div>
                  </th>
                  <th>Description</th>
                  <th className="cursor-pointer hover:text-slate-900 transition-colors text-right" onClick={() => handleSort("amount")}>
                    <div className="flex items-center justify-end gap-1">Amount <SortIcon field="amount" /></div>
                  </th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedExpenses.map((exp) => (
                  <tr key={exp._id}>
                    <td className="text-sm text-slate-500 whitespace-nowrap">{formatDate(exp.date)}</td>
                    <td>
                      <span className={`category-badge ${exp.category.toLowerCase()}`}>
                        {CATEGORY_EMOJI[exp.category]} {exp.category}
                      </span>
                    </td>
                    <td className="text-sm text-slate-600 max-w-[200px] truncate">
                      {exp.description || <span className="text-slate-300 italic">No description</span>}
                    </td>
                    <td className="text-right font-semibold text-slate-900 whitespace-nowrap">
                      ₹{exp.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(exp)}
                          className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all" title="Edit">
                          <FiEdit2 size={15} />
                        </button>
                        <button onClick={() => setDeletingExpenseId(exp._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all" title="Delete">
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 p-4 border-t border-slate-100">
              <button
                onClick={() => fetchExpenses(page - 1, { category: filterCategory, search: searchTerm })}
                disabled={page <= 1}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all"
              >
                <FiChevronLeft size={18} />
              </button>
              {visiblePages.map((p) => {
                return (
                  <button key={p} onClick={() => fetchExpenses(p, { category: filterCategory, search: searchTerm })}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${p === page ? "bg-indigo-600 text-white" : "text-slate-500 hover:bg-slate-100"
                      }`}>
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => fetchExpenses(page + 1, { category: filterCategory, search: searchTerm })}
                disabled={page >= pagination.pages}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Edit Modal — portaled to body to escape overflow-hidden parents */}
      {editingExpense && createPortal(
        <div className="modal-overlay" onClick={() => setEditingExpense(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Edit Expense</h3>
              <button onClick={() => setEditingExpense(null)} className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
                <FiX size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                <input type="date" value={editForm.date} required
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount</label>
                <input type="number" value={editForm.amount} step="0.01" min="0.01" required
                  onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                <select value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="input-field">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_EMOJI[c]} {c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={2} maxLength={500} className="input-field resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditingExpense(null)}
                  className="flex-1 py-2.5 rounded-lg border-2 border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={editLoading}
                  className="btn-primary flex-1 text-sm flex items-center justify-center gap-2"
                  style={{ paddingTop: '10px', paddingBottom: '10px' }}>
                  {editLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Confirmation Modal */}
      {deletingExpenseId && createPortal(
        <div className="modal-overlay" onClick={() => !deleteLoading && setDeletingExpenseId(null)}>
          <div className="modal-content max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <FiTrash2 size={24} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Expense</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to delete this expense? This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeletingExpenseId(null)} disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-lg border-2 border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={confirmDelete} disabled={deleteLoading}
                className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 transition-colors flex items-center justify-center">
                {deleteLoading ? <div className="w-4 h-4 border-2 border-white/30 border-transparent border-t-white rounded-full animate-spin" /> : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
