import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { UserPlus, Mail, Lock, User, AlertCircle, Database } from "lucide-react";

export default function Register() {
  const { register, dbStatus } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Front-end Validations
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.error || 
        "Failed to register. This email might already be registered."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50/60 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      {/* Dynamic Database Banner */}
      {dbStatus && (
        <div className="max-w-md mx-auto w-full px-4 mb-4">
          <div className={`rounded-lg p-3 border flex items-center justify-between text-xs transition-all ${
            dbStatus.type === "mongodb" 
              ? "bg-zinc-100/80 border-zinc-200 text-zinc-800" 
              : "bg-zinc-50 border-zinc-200 text-zinc-700"
          }`}>
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
              <span className="font-medium">
                {dbStatus.type === "mongodb" ? (
                  <>Database: <span className="text-zinc-900 font-semibold">MongoDB Atlas Cloud</span></>
                ) : (
                  <>Database: <span className="text-zinc-600 font-semibold">Local Sandbox Fallback</span></>
                )}
              </span>
            </div>
            <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wider ${
              dbStatus.type === "mongodb" ? "bg-zinc-200 text-zinc-800" : "bg-zinc-150 text-zinc-600 border border-zinc-200"
            }`}>
              {dbStatus.type}
            </span>
          </div>
        </div>
      )}

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-zinc-900 text-white mb-4"
          >
            <UserPlus className="w-5 h-5" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900">
            Create your account
          </h2>
          <p className="mt-1.5 text-xs text-zinc-500">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-zinc-900 underline underline-offset-4 hover:text-zinc-600 transition-colors">
              Sign in to your account
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="bg-white py-8 px-6 shadow-xs rounded-xl border border-zinc-200/80 sm:px-10"
        >
          {error && (
            <div className="mb-5 bg-zinc-50 border border-zinc-200 rounded-lg p-3.5 flex items-start gap-2.5 text-zinc-800 text-xs">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 text-zinc-900 mt-0.5" />
              <div>
                <p className="font-bold">Validation Error</p>
                <p className="text-zinc-600 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Full Name
              </label>
              <div className="mt-1 relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-950 placeholder-zinc-400 bg-zinc-50/30"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Email address
              </label>
              <div className="mt-1 relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-950 placeholder-zinc-400 bg-zinc-50/30"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Password
              </label>
              <div className="mt-1 relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-950 placeholder-zinc-400 bg-zinc-50/30"
                  placeholder="Min 6 characters"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Confirm Password
              </label>
              <div className="mt-1 relative rounded-lg shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 text-sm text-zinc-950 placeholder-zinc-400 bg-zinc-50/30"
                  placeholder="Repeat your password"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg text-xs font-bold uppercase tracking-wider text-white bg-zinc-900 hover:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-1.5">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating Account...
                  </span>
                ) : (
                  "Create Account"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
