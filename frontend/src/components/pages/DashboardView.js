
"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";
import {
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  Plus,
  Search,
  Activity,
  CalendarDays,
  Sparkles,
  ChevronRight,
  Inbox,
} from "lucide-react";
import Link from "next/link";
import useAuthUser from "@/hooks/useAuthUser";
import {
  getNewTicketPath,
  getTicketDetailPath,
  getTicketsPath,
} from "@/lib/routes";

const statCards = [
  {
    key: "total",
    title: "Total tickets",
    icon: Ticket,
    tone: "violet",
  },
  {
    key: "open",
    title: "Open tickets",
    icon: AlertCircle,
    tone: "blue",
  },
  {
    key: "inProgress",
    title: "In progress",
    icon: Clock3,
    tone: "amber",
  },
  {
    key: "resolved",
    title: "Resolved",
    icon: CheckCircle2,
    tone: "green",
  },
];

const agentStatCards = [
  {
    key: "totalAssigned",
    title: "Assigned to me",
    icon: Ticket,
    tone: "violet",
  },
  {
    key: "open",
    title: "Open assigned",
    icon: AlertCircle,
    tone: "blue",
  },
  {
    key: "inProgress",
    title: "In progress",
    icon: Clock3,
    tone: "amber",
  },
  {
    key: "resolved",
    title: "Resolved",
    icon: CheckCircle2,
    tone: "green",
  },
  {
    key: "pending",
    title: "Unassigned queue",
    icon: Inbox,
    tone: "rose",
  },
];

const toneStyles = {
  violet: {
    icon: "bg-violet-100 text-violet-700",
    accent: "bg-violet-500",
    number: "text-violet-700",
  },
  blue: {
    icon: "bg-blue-100 text-blue-700",
    accent: "bg-blue-500",
    number: "text-blue-700",
  },
  amber: {
    icon: "bg-amber-100 text-amber-700",
    accent: "bg-amber-500",
    number: "text-amber-700",
  },
  green: {
    icon: "bg-emerald-100 text-emerald-700",
    accent: "bg-emerald-500",
    number: "text-emerald-700",
  },
  rose: {
    icon: "bg-rose-100 text-rose-700",
    accent: "bg-rose-500",
    number: "text-rose-700",
  },
};

function getStatusStyle(status) {
  const styles = {
    OPEN: "bg-sky-50 text-sky-700 ring-sky-200",
    IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    CLOSED: "bg-slate-100 text-slate-600 ring-slate-200",
  };

  return styles[status] || "bg-slate-100 text-slate-600 ring-slate-200";
}

function getPriorityStyle(priority) {
  const styles = {
    LOW: "text-slate-500",
    MEDIUM: "text-blue-600",
    HIGH: "text-orange-600",
    URGENT: "text-rose-600",
  };

  return styles[priority] || "text-slate-500";
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function fetchDashboard(role) {
  const [statsResponse, ticketsResponse] = await Promise.all([
    api.get("/dashboard/stats"),
    api.get("/tickets", {
      params: {
        page: 1,
        limit: 5,
        sort: "createdAt",
        ...(role === "AGENT" ? { scope: "assigned" } : {}),
      },
    }),
  ]);
  const statsData = statsResponse.data?.data ?? statsResponse.data;
  const ticketData = ticketsResponse.data?.data ?? ticketsResponse.data;

  return {
    stats: {
      total: statsData.total ?? statsData.totalTickets ?? 0,
      totalAssigned: statsData.totalAssigned ?? statsData.total ?? 0,
      open: statsData.open ?? statsData.openTickets ?? 0,
      inProgress: statsData.inProgress ?? statsData.inProgressTickets ?? 0,
      resolved: statsData.resolved ?? statsData.resolvedTickets ?? 0,
      pending: statsData.pending ?? 0,
    },
    tickets: Array.isArray(ticketData)
      ? ticketData
      : ticketData.tickets || [],
  };
}

export default function DashboardPage() {
  const user = useAuthUser();
  const isAgent = user?.role === "AGENT";
  const [stats, setStats] = useState({
    total: 0,
    totalAssigned: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    pending: 0,
  });

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const visibleStatCards = isAgent ? agentStatCards : statCards;

  const loadDashboard = async () => {
    try {
      const dashboard = await fetchDashboard(user?.role);
      setStats(dashboard.stats);
      setTickets(dashboard.tickets);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load dashboard. Please check your backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshDashboard = () => {
    setLoading(true);
    setError("");
    loadDashboard();
  };

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchDashboard(user.role)
      .then((dashboard) => {
        if (!active) return;
        setStats(dashboard.stats);
        setTickets(dashboard.tickets);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load dashboard. Please check your backend API."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      {/* Top intro and quick action */}
      <header className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">
            <span className="h-px w-7 bg-violet-500" />
            TicketFlow workspace
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {isAgent ? "Agent command centre" : "Your support hub"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            {isAgent
              ? "A clear view of your workload, incoming requests and tickets that need your attention."
              : "Keep track of your requests, see what is moving and find the help you need."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={refreshDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:text-violet-700 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <Link
            href={getNewTicketPath(user?.role)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-200 px-4 py-3 text-sm font-semibold !text-violet-600 shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:bg-violet-300"
          >
            <Plus size={17} />
            Create ticket
          </Link>
        </div>
      </header>

      {/* Welcome strip */}
      <section className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr]">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#25234b] via-[#34316a] to-[#5145a8] p-6 text-white sm:p-7">
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-white/5" />
          <div className="absolute -bottom-20 right-28 h-44 w-44 rounded-full bg-violet-300/10 blur-2xl" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-violet-100">
              <Sparkles size={14} />
              {isAgent ? "Agent workspace" : "Personal overview"}
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
              {isAgent ? "Ready to make an impact?" : "Good to see you again"}
              {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100/80">
              {isAgent
                ? "Review your assigned tickets and keep customers updated with timely resolutions."
                : "Your support activity at a glance. Check the latest ticket updates or create a new request."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-indigo-100/80">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Workspace active
              </span>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={14} />
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Activity size={20} />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                Active
              </span>
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-500">
              {isAgent ? "Current assignment load" : "Your ticket activity"}
            </p>
            <p className="mt-1 text-4xl font-bold tracking-tight text-slate-950">
              {loading ? "—" : isAgent ? stats.totalAssigned : stats.total}
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              {isAgent
                ? "Tickets currently assigned to your account."
                : "Total support tickets created from your account."}
            </p>
          </div>
          <Link
            href={getTicketsPath(user?.role)}
            className="mt-5 inline-flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-violet-700 hover:text-violet-900"
          >
            Browse tickets <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 shrink-0 text-rose-600" size={19} />
            <div>
              <p className="text-sm font-semibold text-rose-800">
                Dashboard could not be loaded
              </p>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
            </div>
          </div>
          <button
            onClick={refreshDashboard}
            className="inline-flex items-center gap-2 self-start rounded-lg bg-white px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 sm:self-center"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* KPI tiles */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isAgent ? "Workload breakdown" : "Ticket summary"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isAgent
                ? "Your queue, grouped by current ticket status."
                : "Understand where your support requests stand."}
            </p>
          </div>
          <span className="hidden text-xs font-medium text-slate-400 sm:block">
            Updated from your workspace
          </span>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${
            isAgent ? "xl:grid-cols-5" : "xl:grid-cols-4"
          }`}
        >
          {visibleStatCards.map((card) => {
            const Icon = card.icon;
            const tone = toneStyles[card.tone];
            const cardContent = (
              <div
                key={card.key}
                className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`absolute bottom-0 left-0 top-0 w-1 ${tone.accent}`} />
                <div className="ml-1 flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone.icon}`}>
                    <Icon size={19} />
                  </div>
                  <ArrowUpRight size={16} className="text-slate-300" />
                </div>
                <p className="ml-1 mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.title}
                </p>
                <p className={`ml-1 mt-1 text-3xl font-bold tracking-tight ${tone.number}`}>
                  {loading ? "—" : stats[card.key]}
                </p>
              </div>
            );

            return isAgent && card.key === "pending" ? (
              <Link
                key={card.key}
                href={`${getTicketsPath(user?.role)}?scope=unassigned&status=OPEN`}
                className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                {cardContent}
              </Link>
            ) : (
              cardContent
            );
          })}
        </div>
      </section>

      {/* Recent tickets in a different card-list layout */}
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <Ticket size={18} />
                </span>
                <div>
                  <h2 className="font-bold text-slate-900">
                    {isAgent ? "Your assigned tickets" : "Latest tickets"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {isAgent
                      ? "Recently assigned requests requiring attention."
                      : "Your most recently created support requests."}
                  </p>
                </div>
              </div>
            </div>
            <Link
              href={getTicketsPath(user?.role)}
              className="inline-flex items-center gap-1 self-start text-sm font-semibold text-violet-700 hover:text-violet-900 sm:self-center"
            >
              View all <ChevronRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse items-center gap-3 rounded-xl border border-slate-100 p-4">
                  <div className="h-10 w-10 rounded-xl bg-slate-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/5 rounded bg-slate-100" />
                    <div className="h-2.5 w-1/3 rounded bg-slate-100" />
                  </div>
                  <div className="h-6 w-16 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Inbox size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">No tickets found</h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {isAgent
                  ? "No tickets have been assigned to you yet."
                  : "Create your first support ticket to get started."}
              </p>
              <Link
                href={getNewTicketPath(user?.role)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Plus size={16} /> Create ticket
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {tickets.map((ticket) => (
                <Link
                  href={getTicketDetailPath(user?.role, ticket._id || ticket.id)}
                  key={ticket._id || ticket.id}
                  className="group flex flex-col gap-3 px-5 py-4 transition hover:bg-violet-50/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 group-hover:bg-violet-100 group-hover:text-violet-700">
                      <Ticket size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-violet-800">
                        {ticket.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        <span>#{String(ticket._id || ticket.id).slice(-6)}</span>
                        <span>•</span>
                        <span>{ticket.category || "Uncategorised"}</span>
                        {isAgent && (
                          <>
                            <span>•</span>
                            <span>From {ticket.createdBy?.name || "Unknown"}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{formatDate(ticket.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 pl-[52px] sm:pl-0">
                    <span className={`text-[11px] font-bold ${getPriorityStyle(ticket.priority)}`}>
                      {ticket.priority || "—"}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${getStatusStyle(ticket.status)}`}>
                      {(ticket.status || "UNKNOWN").replace("_", " ")}
                    </span>
                    <ArrowUpRight size={15} className="text-slate-300 transition group-hover:text-violet-600" />
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs text-slate-500 sm:px-6">
            Showing {tickets.length} recent {tickets.length === 1 ? "ticket" : "tickets"}
          </div>
        </div>

        {/* Side panel */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Search size={17} />
              </div>
              <h3 className="font-bold text-slate-900">Quick access</h3>
            </div>
            <div className="mt-4 space-y-2">
              {isAgent && (
                <Link
                  href={`${getTicketsPath(user?.role)}?scope=unassigned&status=OPEN`}
                  className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/60 px-3.5 py-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-100"
                >
                  <span className="flex items-center gap-2">
                    <Inbox size={16} /> Unassigned queue
                  </span>
                  <ChevronRight size={16} />
                </Link>
              )}
              <Link
                href={getTicketsPath(user?.role)}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              >
                <span className="flex items-center gap-2">
                  <Ticket size={16} /> {isAgent ? "All tickets" : "My tickets"}
                </span>
                <ChevronRight size={16} />
              </Link>
              <Link
                href={getNewTicketPath(user?.role)}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
              >
                <span className="flex items-center gap-2">
                  <Plus size={16} /> Create a ticket
                </span>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-[#24264b] p-5 text-white shadow-lg shadow-indigo-950/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-200">
              <Activity size={19} />
            </div>
            <h3 className="mt-4 font-bold">Keep things moving</h3>
            <p className="mt-2 text-xs leading-5 text-indigo-100/75">
              {isAgent
                ? "Review your queue regularly and update ticket progress so requesters stay informed."
                : "Check your ticket status for the latest progress and updates from the support team."}
            </p>
            <Link
              href={getTicketsPath(user?.role)}
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-white hover:text-indigo-200"
            >
              Go to tickets <ArrowUpRight size={14} />
            </Link>
          </div>
        </aside>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
        <span>TicketFlow · Support Management System</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Workspace overview
        </span>
      </footer>
    </main>
  );
}