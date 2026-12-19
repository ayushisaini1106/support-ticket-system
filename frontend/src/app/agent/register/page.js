"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LifeBuoy, User, Mail, Lock, KeyRound, ShieldCheck } from "lucide-react";
import api from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function AgentRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    agentSecret: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        ...(form.agentSecret.trim()
          ? { agentSecret: form.agentSecret.trim() }
          : {}),
      };

      const response = await api.post("/auth/agent/register", payload);
      const data = response.data.data;

      saveAuth(data.token, data.user);
      router.replace("/agent/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Agent registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const iconStyle =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6fc] px-4 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635bff] text-white shadow-lg shadow-indigo-200">
            <LifeBuoy size={29} />
          </div>

          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
            <ShieldCheck size={14} />
            Agent Portal
          </span>

          <h1 className="text-2xl font-bold text-[#172033]">
            Create Agent Account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Register as a fresh support agent to manage and resolve tickets.
          </p>
        </div>

        <div className="card-shadow rounded-2xl border border-gray-100 bg-white p-7 sm:p-9">
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1 text-sm font-medium">
            <Link
              href="/user/register"
              className="rounded-lg py-2 text-center text-gray-500 transition hover:text-gray-800"
            >
              User Signup
            </Link>
            <Link
              href="/agent/register"
              className="rounded-lg bg-white py-2 text-center font-semibold text-[#635bff] shadow-sm"
            >
              Agent Signup
            </Link>
          </div>

          <h2 className="text-xl font-bold text-gray-800">Agent Register</h2>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div className="relative">
                <User size={19} className={iconStyle} />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input-field w-full"
                  style={{ paddingLeft: "48px" }}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <Mail size={19} className={iconStyle} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field w-full"
                  style={{ paddingLeft: "48px" }}
                  placeholder="agent@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <Lock size={19} className={iconStyle} />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-field w-full"
                  style={{ paddingLeft: "48px" }}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Agent Invite Code{" "}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <div className="relative">
                <KeyRound size={19} className={iconStyle} />
                <input
                  type="password"
                  name="agentSecret"
                  value={form.agentSecret}
                  onChange={handleChange}
                  className="input-field w-full"
                  style={{ paddingLeft: "48px" }}
                  placeholder="Only if required by server"
                  autoComplete="off"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#635bff] py-3 font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating agent account..." : "Create Agent Account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Already have an agent account?{" "}
            <Link
              href="/agent/login"
              className="font-semibold text-[#635bff] hover:underline"
            >
              Agent Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 TicketFlow. All rights reserved.
        </p>
      </div>
    </main>
  );
}
