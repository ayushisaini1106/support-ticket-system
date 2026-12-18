
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";

const statsConfig = [
  {
    key: "total",
    title: "Total Tickets",
    icon: Ticket,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    key: "open",
    title: "Open Tickets",
    icon: AlertCircle,
    color: "bg-orange-50 text-orange-600",
  },
  {
    key: "inProgress",
    title: "In Progress",
    icon: Clock3,
    color: "bg-blue-50 text-blue-600",
  },
  {
    key: "resolved",
    title: "Resolved",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
];

function StatusBadge({ status }) {
  const styles = {
    OPEN: "bg-orange-50 text-orange-600",
    IN_PROGRESS: "bg-blue-50 text-blue-600",
    RESOLVED: "bg-green-50 text-green-600",
    CLOSED: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {(status || "UNKNOWN").replace("_", " ")}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const styles = {
    LOW: "text-gray-500",
    MEDIUM: "text-blue-600",
    HIGH: "text-orange-600",
    URGENT: "text-red-600",
  };

  return (
    <span className={`text-xs font-semibold ${styles[priority] || "text-gray-500"}`}>
      {priority || "N/A"}
    </span>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const [statsResponse, ticketsResponse] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/tickets", {
          params: { page: 1, limit: 5, sort: "createdAt" },
        }),
      ]);

      setStats(statsResponse.data.data);
      setTickets(
        ticketsResponse.data.data?.tickets ||
        ticketsResponse.data.data ||
        []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard. Please check the backend connection."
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
    let active = true;
    Promise.all([
      api.get("/dashboard/stats"),
      api.get("/tickets", {
        params: { page: 1, limit: 5, sort: "createdAt" },
      }),
    ])
      .then(([statsResponse, ticketsResponse]) => {
        if (!active) return;
        setStats(statsResponse.data.data);
        setTickets(
          ticketsResponse.data.data?.tickets ||
          ticketsResponse.data.data ||
          []
        );
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load dashboard. Please check the backend connection."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-gray-500">
            Welcome back!
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage your support tickets.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={refreshDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            href="/tickets/new"
            className="flex items-center gap-2 rounded-lg bg-[#635bff] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#5148e5]"
          >
            <Plus size={17} />
            Create Ticket
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            onClick={refreshDashboard}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsConfig.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.key}
              className="card-shadow rounded-xl border border-[#e9ebf2] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={17} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-[#172033]">
                {loading ? "—" : stats?.[item.key] ?? 0}
              </h2>
            </div>
          );
        })}
      </div>

      <section className="card-shadow overflow-hidden rounded-xl border border-[#e9ebf2] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#e9ebf2] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#172033]">
              Recent Tickets
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Latest support requests
            </p>
          </div>

          <Link
            href="/tickets"
            className="text-sm font-semibold text-[#635bff] hover:underline"
          >
            View all tickets →
          </Link>
        </div>

        <div className="mobile-table">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-[#fafbfe] text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Ticket</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Priority</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-sm text-gray-400">
                    Loading tickets...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-sm text-gray-400">
                    No tickets found.
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <Link
                        href={`/tickets/${ticket._id}`}
                        className="font-semibold text-gray-800 hover:text-[#635bff]"
                      >
                        {ticket.title}
                      </Link>
                      <p className="mt-1 text-xs text-gray-400">
                        #{ticket._id.slice(-6).toUpperCase()}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {ticket.category}
                    </td>

                    <td className="px-5 py-4">
                      <PriorityBadge priority={ticket.priority} />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={ticket.status} />
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
