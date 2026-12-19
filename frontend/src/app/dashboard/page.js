
"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  Plus,
  Search,
} from "lucide-react";
import Link from "next/link";
import useAuthUser from "@/hooks/useAuthUser";

const statCards = [
  {
    key: "total",
    title: "Total Tickets",
    icon: Ticket,
    color: "bg-violet-100 text-violet-600",
  },
  {
    key: "open",
    title: "Open Tickets",
    icon: AlertCircle,
    color: "bg-blue-100 text-blue-600",
  },
  {
    key: "inProgress",
    title: "In Progress",
    icon: Clock,
    color: "bg-amber-100 text-amber-600",
  },
  {
    key: "resolved",
    title: "Resolved",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-600",
  },
];

const agentStatCards = [
  {
    key: "totalAssigned",
    title: "Assigned to Me",
    icon: Ticket,
    color: "bg-violet-100 text-violet-600",
  },
  {
    key: "open",
    title: "Open Assigned",
    icon: AlertCircle,
    color: "bg-blue-100 text-blue-600",
  },
  {
    key: "inProgress",
    title: "In Progress",
    icon: Clock,
    color: "bg-amber-100 text-amber-600",
  },
  {
    key: "resolved",
    title: "Resolved",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    key: "pending",
    title: "Unassigned Queue",
    icon: AlertCircle,
    color: "bg-rose-100 text-rose-600",
  },
];

function getStatusStyle(status) {
  const styles = {
    OPEN: "bg-blue-50 text-blue-700",
    IN_PROGRESS: "bg-amber-50 text-amber-700",
    RESOLVED: "bg-emerald-50 text-emerald-700",
    CLOSED: "bg-gray-100 text-gray-600",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
}

function getPriorityStyle(priority) {
  const styles = {
    LOW: "text-gray-500",
    MEDIUM: "text-blue-600",
    HIGH: "text-orange-600",
    URGENT: "text-red-600",
  };

  return styles[priority] || "text-gray-500";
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
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">
            Overview / Dashboard
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            {isAgent ? "Agent Dashboard" : "Dashboard"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {isAgent
              ? "Manage tickets assigned to you and review the unassigned queue."
              : "Monitor and manage your support tickets."}
          </p>
        </div>

        <Link
          href="/tickets/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Plus size={17} />
          Create Ticket
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            onClick={refreshDashboard}
            className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${isAgent ? "xl:grid-cols-5" : "xl:grid-cols-4"}`}>
        {visibleStatCards.map((card) => {
          const Icon = card.icon;
          const cardContent = (
            <div
              key={card.key}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight size={17} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {card.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-gray-900">
                {loading ? "—" : stats[card.key]}
              </h2>
            </div>
          );

          return isAgent && card.key === "pending" ? (
            <Link
              key={card.key}
              href="/tickets?scope=unassigned&status=OPEN"
              className="rounded-xl transition hover:-translate-y-0.5"
            >
              {cardContent}
            </Link>
          ) : cardContent;
        })}
      </div>

      {/* Recent Tickets */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {isAgent ? "Tickets Assigned to Me" : "Recent Tickets"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {isAgent
                ? "Your most recently assigned support requests."
                : "Latest support requests."}
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {isAgent && (
              <Link
                href="/tickets?scope=unassigned&status=OPEN"
                className="text-sm font-semibold text-violet-600 hover:text-violet-800"
              >
                Unassigned queue →
              </Link>
            )}
            <Link
              href="/tickets"
              className="text-sm font-semibold text-violet-600 hover:text-violet-800"
            >
              View all tickets →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <Ticket size={35} className="text-gray-300" />

            <h3 className="mt-3 font-semibold text-gray-800">
              No tickets found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {isAgent
                ? "No tickets have been assigned to you yet."
                : "Create your first support ticket."}
            </p>

            <Link
              href="/tickets/new"
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Create Ticket
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">
                    Ticket
                  </th>
                  {isAgent && (
                    <th className="px-5 py-4 font-semibold">Requester</th>
                  )}
                  <th className="px-5 py-4 font-semibold">
                    Category
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Priority
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>
                  <th className="px-5 py-4 font-semibold">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {tickets.map((ticket) => (
                  <tr
                    key={ticket._id || ticket.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {ticket.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        #{String(ticket._id || ticket.id).slice(-6)}
                      </p>
                    </td>

                    {isAgent && (
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {ticket.createdBy?.name || "Unknown"}
                      </td>
                    )}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {ticket.category || "—"}
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-semibold ${getPriorityStyle(
                        ticket.priority
                      )}`}
                    >
                      {ticket.priority || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          ticket.status
                        )}`}
                      >
                        {(ticket.status || "UNKNOWN").replace(
                          "_",
                          " "
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Search size={14} />
        TicketFlow Support Management System
      </div>
    </div>
  );
}
