"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError, hydrate, _hydrated, token } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [localError, setLocalError] = useState("");

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    if (_hydrated && token) router.push("/dashboard");
  }, [_hydrated, token, router]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setLocalError("");
    clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (!formData.name || !formData.email || !formData.password) {
      setLocalError("Please fill in all fields");
      return;
    }
    if (formData.password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }

    try {
      await register(formData.name, formData.email, formData.password);
      router.push("/dashboard");
    } catch (err) {
      setLocalError(err.message || "Registration failed");
    }
  };

  const displayError = localError || error;

  return (
    <div className="auth-container">
      {/* Brand side */}
      <div className="auth-brand">
        <div className="relative z-10 text-center text-white">
          <div className="text-6xl mb-6" style={{ animation: "float 3s ease-in-out infinite" }}>💰</div>
          <h2 className="text-3xl font-bold mb-3 tracking-tight">Get Started</h2>
          <p className="text-indigo-200 text-lg max-w-xs mx-auto leading-relaxed">
            Join thousands managing their finances smarter with Expense Tracker.
          </p>
          <div className="mt-8 flex flex-col gap-3 text-indigo-300 text-sm">
            <div className="flex items-center gap-2 justify-center">
              <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-xs">✓</span>
              Free to use forever
            </div>
            <div className="flex items-center gap-2 justify-center">
              <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-xs">✓</span>
              Secure & private
            </div>
            <div className="flex items-center gap-2 justify-center">
              <span className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center text-xs">✓</span>
              Set up in 30 seconds
            </div>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="auth-form-side">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
            <p className="text-slate-500">Start tracking your expenses today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                <input type="text" name="name" value={formData.name} onChange={handleChange}
                  placeholder="John Doe" className="input-field" style={{ paddingLeft: '44px' }} autoComplete="name" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                <input type="email" name="email" value={formData.email} onChange={handleChange}
                  placeholder="you@example.com" className="input-field" style={{ paddingLeft: '44px' }} autoComplete="email" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                <input type={showPassword ? "text" : "password"} name="password" value={formData.password}
                  onChange={handleChange} placeholder="Min. 6 characters" className="input-field"
                  style={{ paddingLeft: '44px', paddingRight: '44px' }} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            {displayError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg animate-fade-in">
                <p className="text-sm text-red-600">{displayError}</p>
              </div>
            )}

            <button type="submit" disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-2">
              {isLoading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</>
              ) : (
                <>Create Account <FiArrowRight size={16} /></>
              )}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
