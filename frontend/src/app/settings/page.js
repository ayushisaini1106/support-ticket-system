"use client";

import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Ticket,
  UserRound,
  UsersRound,
} from "lucide-react";
import useAuthUser from "@/hooks/useAuthUser";
import { logout } from "@/lib/auth";

export default function SettingsPage() {
  const user = useAuthUser();
  const router = useRouter();
  const isAgent = user?.role === "AGENT";
  const permissions = isAgent
    ? [
        "View and manage support tickets",
        "Assign and reassign tickets",
        "Update ticket status and priority",
        "Add comments and review activity",
      ]
    : [
        "Create and track your own tickets",
        "Comment on your own tickets",
        "Edit or delete open tickets",
        "View ticket status and activity",
      ];

  const handleSignOut = () => {
    logout();
    router.replace("/user/login");
  };

  return (
    <div className="space-y-7">
      <header>
        <p className="text-sm text-gray-500">Workspace / Settings</p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Review your account details, access level, and sign-in session.
        </p>
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#29245c] via-[#4839a5] to-[#635bff] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[34px] border-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">
              Account overview
            </p>
            <h2 className="mt-2 truncate text-2xl font-bold">
              {user?.name || "Loading account..."}
            </h2>
            <p className="mt-1 truncate text-sm text-violet-100">
              {user?.email || "Your account details"}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <BadgeCheck size={15} />
            {user?.role || "Account"}
          </span>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <UserRound size={20} />
            </span>
            <div>
              <h2 className="font-bold text-gray-900">Profile information</h2>
              <p className="text-sm text-gray-500">Your account identity</p>
            </div>
          </div>

          <dl className="mt-5 divide-y divide-gray-100">
            <div className="flex items-center gap-3 py-4">
              <UserRound size={17} className="text-gray-400" />
              <div className="min-w-0">
                <dt className="text-xs text-gray-500">Full name</dt>
                <dd className="mt-1 truncate text-sm font-medium text-gray-900">
                  {user?.name || "—"}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3 py-4">
              <Mail size={17} className="text-gray-400" />
              <div className="min-w-0">
                <dt className="text-xs text-gray-500">Email address</dt>
                <dd className="mt-1 truncate text-sm font-medium text-gray-900">
                  {user?.email || "—"}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3 py-4">
              <ShieldCheck size={17} className="text-gray-400" />
              <div className="min-w-0">
                <dt className="text-xs text-gray-500">Account role</dt>
                <dd className="mt-1 text-sm font-medium text-gray-900">
                  {user?.role || "—"}
                </dd>
              </div>
            </div>
          </dl>
          <p className="mt-1 text-xs leading-5 text-gray-400">
            Profile details are managed by your support system administrator.
          </p>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              {isAgent ? <UsersRound size={20} /> : <Ticket size={20} />}
            </span>
            <div>
              <h2 className="font-bold text-gray-900">Your access</h2>
              <p className="text-sm text-gray-500">
                Permissions for your {isAgent ? "Agent" : "User"} account
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {permissions.map((permission) => (
              <li
                key={permission}
                className="flex items-start gap-3 text-sm text-gray-700"
              >
                <BadgeCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                {permission}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:col-span-2 sm:p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <KeyRound size={20} />
              </span>
              <div>
                <h2 className="font-bold text-gray-900">Sign-in session</h2>
                <p className="mt-1 text-sm text-gray-500">
                  You are signed in as {user?.email || "your account"}.
                  Sign out when you finish using a shared device.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
