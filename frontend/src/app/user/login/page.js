
// "use client";

// import { useState } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { LifeBuoy, Mail, Lock, Eye, EyeOff } from "lucide-react";
// import { saveAuth } from "../../lib/auth";


// export default function LoginPage() {
//   const router = useRouter();

//   const [form, setForm] = useState({
//     email: "",
//     password: "",
//   });

//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleChange = (e) => {
//     setForm({
//       ...form,
//       [e.target.name]: e.target.value,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");

//     try {
//       setLoading(true);

//       const response = await api.post("/auth/login", form);
//       const data = response.data.data;

//       saveAuth(data.token, data.user);

//       router.replace("/dashboard");
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Login failed. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <main className="flex min-h-screen items-center justify-center bg-[#f5f6fc] px-4 py-10">
//       <div className="w-full max-w-[440px]">
//         <div className="mb-8 flex flex-col items-center text-center">
//           <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635bff] text-white shadow-lg shadow-indigo-200">
//             <LifeBuoy size={29} />
//           </div>

//           <h1 className="text-2xl font-bold text-[#172033]">
//             Welcome to TicketFlow
//           </h1>

//           <p className="mt-2 text-sm text-gray-500">
//             Sign in to manage your support tickets
//           </p>
//         </div>

//         <div className="card-shadow rounded-2xl border border-gray-100 bg-white p-7 sm:p-9">
//           <h2 className="text-xl font-bold text-gray-800">
//             Sign in
//           </h2>

//           <p className="mt-1 text-sm text-gray-500">
//             Enter your account details below.
//           </p>

//           {error && (
//             <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="mt-7 space-y-5">
//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Email Address
//               </label>

//               <div className="relative">
//                 <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
//                 <input
//                   type="email"
//                   name="email"
//                   value={form.email}
//                   onChange={handleChange}
//                   placeholder="you@example.com"
//                   className="input-field pl-10"
//                   required
//                 />
//               </div>
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium text-gray-700">
//                 Password
//               </label>

//               <div className="relative">
//                 <Lock className="absolute left-3 top-3 text-gray-400" size={18} />

//                 <input
//                   type={showPassword ? "text" : "password"}
//                   name="password"
//                   value={form.password}
//                   onChange={handleChange}
//                   placeholder="Enter your password"
//                   className="input-field px-10"
//                   required
//                   minLength={8}
//                 />

//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-3 text-gray-400"
//                   aria-label="Toggle password visibility"
//                 >
//                   {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                 </button>
//               </div>
//             </div>

//             <button
//               type="submit"
//               disabled={loading}
//               className="w-full rounded-lg bg-[#635bff] py-3 font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {loading ? "Signing in..." : "Sign In"}
//             </button>
//           </form>

//           <p className="mt-7 text-center text-sm text-gray-500">
//             Don't have an account?{" "}
//             <Link href="/register" className="font-semibold text-[#635bff] hover:underline">
//               Create account
//             </Link>
//           </p>
//         </div>

//         <p className="mt-6 text-center text-xs text-gray-400">
//           © 2026 TicketFlow. All rights reserved.
//         </p>
//       </div>
//     </main>
//   );
// }




"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LifeBuoy,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "@/lib/api";
import { saveAuth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/login", form);
      const data = response.data.data;

      if (!data?.token || !data?.user) {
        throw new Error("Invalid login response from server.");
      }

      saveAuth(data.token, data.user);

      router.replace(
        data.user.role === "AGENT" ? "/agent/dashboard" : "/user/dashboard"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6fc] px-4 py-10">
      <div className="w-full max-w-[440px]">

        {/* Header */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#635bff] text-white shadow-lg shadow-indigo-200">
            <LifeBuoy size={29} />
          </div>

          <h1 className="text-2xl font-bold text-[#172033]">
            Welcome to TicketFlow
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to manage your support tickets
          </p>
        </div>

        {/* Login Card */}
        <div className="card-shadow rounded-2xl border border-gray-100 bg-white p-7 sm:p-9">
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-gray-100 p-1 text-sm font-medium">
            <Link
              href="/user/login"
              className="rounded-lg bg-white py-2 text-center font-semibold text-[#635bff] shadow-sm"
            >
              User Login
            </Link>
            <Link
              href="/agent/login"
              className="rounded-lg py-2 text-center text-gray-500 transition hover:text-gray-800"
            >
              Agent Login
            </Link>
          </div>

          <h2 className="text-xl font-bold text-gray-800">
            Sign in
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter your account details below.
          </p>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  name="email"
                  suppressHydrationWarning
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="input-field w-full"
                  style={{ paddingLeft: "48px" }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  suppressHydrationWarning
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="input-field w-full"
                  style={{
                    paddingLeft: "48px",
                    paddingRight: "48px",
                  }}
                  autoComplete="current-password"
                  required
                  minLength={8}
                />

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              suppressHydrationWarning
              disabled={loading}
              className="w-full rounded-lg bg-[#635bff] py-3 font-semibold text-white transition hover:bg-[#5148e5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Register Link */}
          <p className="mt-7 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/user/register"
              className="font-semibold text-[#635bff] hover:underline"
            >
              Create account
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-gray-400">
            Are you a support agent?{" "}
            <Link
              href="/agent/register"
              className="font-semibold text-[#635bff] hover:underline"
            >
              Register as Agent
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 TicketFlow. All rights reserved.
        </p>
      </div>
    </main>
  );
}
