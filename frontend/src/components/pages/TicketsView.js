
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  SlidersHorizontal,
  Ticket,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Inbox,
  X,
} from "lucide-react";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";
import {
  getNewTicketPath,
  getTicketDetailPath,
  getTicketsPath,
} from "@/lib/routes";

const initialFilters = {
  search: "",
  status: "",
  priority: "",
  category: "",
  scope: "all",
};

const statusStyles = {
  OPEN: "bg-sky-50 text-sky-700 ring-sky-200",
  IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CLOSED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const priorityStyles = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-orange-50 text-orange-700",
  URGENT: "bg-rose-50 text-rose-700",
};

export default function TicketsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchValue = searchParams.get("search") || "";
  const requestedScope = searchParams.get("scope") || "all";
  const requestedStatus = searchParams.get("status") || "";
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = useAuthUser();

  const loadTickets = useCallback(async (page, currentFilters) => {
    try {
      const params = {
        ...currentFilters,
        page,
        limit: 5,
        sort: "createdAt",
      };
      if (user?.role !== "AGENT") delete params.scope;

      const response = await api.get("/tickets", {
        params,
      });
      setTickets(response.data.data.tickets);
      setPagination(response.data.data.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const urlFilters = {
      ...initialFilters,
      search: searchValue,
      status: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].includes(
        requestedStatus
      )
        ? requestedStatus
        : "",
      scope:
        user.role === "AGENT" &&
        ["all", "assigned", "unassigned"].includes(requestedScope)
          ? requestedScope
          : "all",
    };
    const params = {
      ...urlFilters,
      page: 1,
      limit: 5,
      sort: "createdAt",
    };
    if (user.role !== "AGENT") delete params.scope;

    api.get("/tickets", {
      params,
    })
      .then((response) => {
        if (!active) return;
        setFilters(urlFilters);
        setAppliedFilters(urlFilters);
        setTickets(response.data.data.tickets);
        setPagination(response.data.data.pagination);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load tickets.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchValue, requestedScope, requestedStatus, user]);

  const refreshTickets = (page, currentFilters = appliedFilters) => {
    setLoading(true);
    setError("");
    loadTickets(page, currentFilters);
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setAppliedFilters(filters);
    setPagination((current) => ({ ...current, page: 1 }));
    refreshTickets(1, filters);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setPagination((current) => ({ ...current, page: 1 }));

    if (searchParams.toString()) {
      router.replace(getTicketsPath(user?.role));
      return;
    }

    refreshTickets(1, initialFilters);
  };

  const deleteTicket = async (ticketId) => {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;

    try {
      await api.delete(`/tickets/${ticketId}`);
      refreshTickets(pagination.page);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete ticket.");
    }
  };

  const isAgent = user?.role === "AGENT";

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      {/* Page introduction */}
      <header className="relative overflow-hidden rounded-3xl bg-[#202143] px-6 py-7 text-white sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border-[36px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
              <span className="h-px w-7 bg-violet-300" />
              Support workspace
            </div>
            <p className="text-xs text-indigo-200/70">Overview / Tickets</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {isAgent ? "Ticket command centre" : "Your tickets"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100/75">
              {isAgent
                ? "Review assigned work, triage incoming requests and keep every ticket moving."
                : "Find your support requests, follow their progress and manage the details in one place."}
            </p>
          </div>
          <Link
            href={getNewTicketPath(user?.role)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-sm font-bold !text-violet-600 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-200"
          >
            <Plus size={17} /> Create ticket
          </Link>
        </div>
        <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-xs text-indigo-100/70">
          <span className="inline-flex items-center gap-2">
            <Ticket size={14} /> {isAgent ? "Agent ticket management" : "Personal ticket list"}
          </span>
          <span className="h-1 w-1 rounded-full bg-indigo-200/50" />
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={14} /> {pagination.total} total {pagination.total === 1 ? "ticket" : "tickets"}
          </span>
        </div>
      </header>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
              <SlidersHorizontal size={19} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Find a ticket</h2>
              <p className="mt-0.5 text-xs text-slate-500">Narrow down the list using the filters below.</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={applyFilters}
          className="flex flex-col gap-2.5 xl:flex-row xl:items-center"
        >
          <label className="relative min-w-0 xl:flex-[2]">
            <span className="sr-only">Search tickets</span>
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={filters.search}
              onChange={(event) => setFilters({ ...filters, search: event.target.value })}
              placeholder="Search title or description"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
            />
          </label>

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(event) => setFilters({ ...filters, status: event.target.value })}
            className="h-10 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 xl:flex-1"
          >
            <option value="">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(event) => setFilters({ ...filters, priority: event.target.value })}
            className="h-10 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 xl:flex-1"
          >
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>

          <input
            aria-label="Filter by category"
            value={filters.category}
            onChange={(event) => setFilters({ ...filters, category: event.target.value })}
            placeholder="Category"
            maxLength={80}
            className="h-10 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 xl:flex-1"
          />

          {isAgent && (
            <select
              aria-label="Filter by assignment"
              value={filters.scope}
              onChange={(event) => setFilters({ ...filters, scope: event.target.value })}
              className="h-10 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100 xl:flex-1"
            >
              <option value="all">All tickets</option>
              <option value="assigned">Assigned to me</option>
              <option value="unassigned">Unassigned queue</option>
            </select>
          )}

          <div className="flex min-w-0 gap-2 xl:flex-[2]">
            <button
              type="submit"
              className="inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-violet-600 px-2 text-xs font-bold text-white shadow-md shadow-violet-600/15 transition hover:bg-violet-700"
            >
              <Search size={14} /> Apply filters
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
            >
              <RefreshCw size={14} /> Clear filters
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error" className="rounded p-1 hover:bg-rose-100">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Ticket results */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Inbox size={19} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                {isAgent ? "Ticket queue" : "Your support requests"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {loading ? "Loading your results..." : `${pagination.total} matching ${pagination.total === 1 ? "ticket" : "tickets"}`}
              </p>
            </div>
          </div>
          <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
            {isAgent ? "Agent view" : "User view"}
          </span>
        </div>

        {loading ? (
          <div className="space-y-3 p-5 sm:p-6">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-100 p-4">
                <div className="h-11 w-11 rounded-xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/5 rounded bg-slate-100" />
                  <div className="h-2.5 w-1/3 rounded bg-slate-100" />
                </div>
                <div className="h-6 w-20 rounded-full bg-slate-100" />
              </div>
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox size={27} />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">No tickets found</h3>
            <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
              No tickets match your current filters. Try adjusting your search or create a new ticket.
            </p>
            <Link href={getNewTicketPath(user?.role)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
              <Plus size={16} /> Create ticket
            </Link>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                    <th className="px-6 py-4">Ticket</th>
                    {isAgent && <th className="px-5 py-4">Requester</th>}
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket._id} className="group transition hover:bg-violet-50/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 group-hover:bg-violet-100 group-hover:text-violet-700">
                            <Ticket size={17} />
                          </div>
                          <div className="min-w-0">
                            <Link className="block max-w-[240px] truncate text-sm font-bold text-slate-800 hover:text-violet-700" href={getTicketDetailPath(user?.role, ticket._id)}>
                              {ticket.title}
                            </Link>
                            <p className="mt-1 text-[10px] font-semibold tracking-wider text-slate-400">
                              #{ticket._id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>
                      {isAgent && <td className="px-5 py-4 text-sm text-slate-600">{ticket.createdBy?.name || "Unknown"}</td>}
                      <td className="px-5 py-4 text-sm text-slate-600">{ticket.category}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${priorityStyles[ticket.priority] || priorityStyles.LOW}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusStyles[ticket.status] || statusStyles.CLOSED}`}>
                          {ticket.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={getTicketDetailPath(user?.role, ticket._id)}
                            aria-label={`Edit ${ticket.title}`}
                            title="Edit ticket"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                          >
                            <Pencil size={16} />
                          </Link>
                          {(isAgent || ticket.status === "OPEN") && (
                            <button
                              type="button"
                              aria-label={`Delete ${ticket.title}`}
                              title="Delete ticket"
                              onClick={() => deleteTicket(ticket._id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 lg:hidden">
              {tickets.map((ticket) => (
                <article key={ticket._id} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                        <Ticket size={17} />
                      </div>
                      <div className="min-w-0">
                        <Link href={getTicketDetailPath(user?.role, ticket._id)} className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-violet-700">
                          {ticket.title}
                        </Link>
                        <p className="mt-1 text-[11px] text-slate-400">#{ticket._id.slice(-6).toUpperCase()}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Link
                        href={getTicketDetailPath(user?.role, ticket._id)}
                        aria-label={`Edit ${ticket.title}`}
                        title="Edit ticket"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Pencil size={16} />
                      </Link>
                      {(isAgent || ticket.status === "OPEN") && (
                        <button
                          type="button"
                          aria-label={`Delete ${ticket.title}`}
                          title="Delete ticket"
                          onClick={() => deleteTicket(ticket._id)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">{ticket.category}</span>
                    <span className={`rounded-full px-2.5 py-1 font-bold ${priorityStyles[ticket.priority] || priorityStyles.LOW}`}>{ticket.priority}</span>
                    <span className={`rounded-full px-2.5 py-1 font-bold ring-1 ring-inset ${statusStyles[ticket.status] || statusStyles.CLOSED}`}>{ticket.status.replace("_", " ")}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
                    {isAgent && <span>Requester: {ticket.createdBy?.name || "Unknown"}</span>}
                    <span>Created {new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs font-medium text-slate-500">
            Showing page {pagination.page} of {pagination.totalPages} · {pagination.total} total tickets
          </p>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => refreshTickets(pagination.page - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <span className="min-w-[72px] text-center text-xs font-bold text-slate-600">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => refreshTickets(pagination.page + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-violet-200 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}