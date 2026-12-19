
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LifeBuoy, User, Mail, Lock } from "lucide-react";
import api from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/register", form);
      const data = response.data.data;

      // Save authentication token and user
      saveAuth(data.token, data.user);

      router.replace("/user/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputWrapper = "relative";

  const iconStyle =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400";

  const inputStyle =
    "input-field w-full";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6fc] px-4 py-10">

      <div className="w-full max-w-[440px]">

        {/* Header */}
        <div className="mb-8 flex flex-col items-center text-center">

          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635bff] text-white">
            <LifeBuoy size={29} />
          </div>

          <h1 className="text-2xl font-bold text-[#172033]">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Join TicketFlow and manage your support requests.
          </p>

        </div>

        {/* Register Card */}
        <div className="card-shadow rounded-2xl border border-gray-100 bg-white p-7 sm:p-9">
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1 text-sm font-medium">
            <Link
              href="/user/register"
              className="rounded-lg bg-white py-2 text-center font-semibold text-[#635bff] shadow-sm"
            >
              User Signup
            </Link>
            <Link
              href="/agent/register"
              className="rounded-lg py-2 text-center text-gray-500 transition hover:text-gray-800"
            >
              Agent Signup
            </Link>
          </div>

          <h2 className="text-xl font-bold text-gray-800">
            Register
          </h2>

          {/* Error Message */}
          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div className={inputWrapper}>
                <User size={19} className={iconStyle} />

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputStyle}
                  style={{ paddingLeft: "48px" }}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className={inputWrapper}>
                <Mail size={19} className={iconStyle} />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputStyle}
                  style={{ paddingLeft: "48px" }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className={inputWrapper}>
                <Lock size={19} className={iconStyle} />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className={inputStyle}
                  style={{ paddingLeft: "48px" }}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#635bff] py-3 font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>

          </form>

          {/* Login Link */}
          <p className="mt-7 text-center text-sm text-gray-500">
            Already registered?{" "}
            <Link
              href="/user/login"
              className="font-semibold text-[#635bff] hover:underline"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </main>
  );
}
