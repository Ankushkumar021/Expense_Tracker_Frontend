"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { MdDashboard, MdAddCircle, MdReceiptLong, MdLogout, MdMenu, MdClose } from "react-icons/md";
import { useAuthStore } from "@/stores/authStore";
import { useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const links = [
    { href: "/dashboard", icon: <MdDashboard size={20} />, label: "Dashboard" },
    { href: "/add-expense", icon: <MdAddCircle size={20} />, label: "Add Expense" },
    { href: "/expenses", icon: <MdReceiptLong size={20} />, label: "Expenses" },
  ];

  return (
    <nav className="navbar text-white">
      <div className="max-w-7xl mx-auto w-full px-4 py-3">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="text-2xl group-hover:scale-110 transition-transform">💰</div>
            <h1 className="text-lg font-bold hidden sm:block tracking-tight">
              Expense Tracker
            </h1>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${pathname === link.href ? "active" : ""}`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* User & Logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-sm font-bold border border-white/20">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <span className="text-sm font-medium hidden sm:inline opacity-90">
                {user?.name}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="nav-link"
              style={{ paddingLeft: '12px', paddingRight: '12px' }}
              title="Logout"
            >
              <MdLogout size={18} />
              <span className="hidden sm:inline text-sm">Logout</span>
            </button>
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {menuOpen ? <MdClose size={22} /> : <MdMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-1 animate-fade-in">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`nav-link ${pathname === link.href ? "active" : ""}`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav >
  );
}
