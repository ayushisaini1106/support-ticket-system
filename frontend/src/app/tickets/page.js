"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";

const initialFilters = {
  search: "",
  status: "",
  priority: "",
  category: "",
  scope: "all",
};

export default function TicketsPage() {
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
        limit: 10,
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
      limit: 10,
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

  const deleteTicket = async (ticketId) => {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;

    try {
      await api.delete(`/tickets/${ticketId}`);
      refreshTickets(pagination.page);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete ticket.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Overview / Tickets</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">{user?.role === "AGENT" ? "Ticket Management" : "Tickets"}</h1>
          <p className="mt-1 text-sm text-gray-500">{user?.role === "AGENT" ? "Review assigned work and manage the unassigned queue." : "Search and manage support requests."}</p>
        </div>
        <Link href="/tickets/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
          <Plus size={17} /> Create Ticket
        </Link>
      </div>

      <form onSubmit={applyFilters} className={`grid gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2 ${user?.role === "AGENT" ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
        <label className="relative">
          <span className="sr-only">Search tickets</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search title or description" className="input-field" style={{ paddingLeft: "40px" }} />
        </label>
        <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="input-field">
          <option value="">All statuses</option>
          <option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Closed</option>
        </select>
        <select aria-label="Filter by priority" value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })} className="input-field">
          <option value="">All priorities</option>
          <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option>
        </select>
        <input aria-label="Filter by category" value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })} placeholder="Category" maxLength={80} className="input-field" />
        {user?.role === "AGENT" && (
          <select aria-label="Filter by assignment" value={filters.scope} onChange={(event) => setFilters({ ...filters, scope: event.target.value })} className="input-field">
            <option value="all">All tickets</option>
            <option value="assigned">Assigned to me</option>
            <option value="unassigned">Unassigned queue</option>
          </select>
        )}
        <button type="submit" className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700">Apply filters</button>
      </form>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        {loading ? <p className="p-10 text-center text-sm text-gray-500">Loading tickets...</p> : tickets.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">No tickets match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr><th className="px-5 py-4">Ticket</th>{user?.role === "AGENT" && <th className="px-5 py-4">Requester</th>}<th className="px-5 py-4">Category</th><th className="px-5 py-4">Priority</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="px-5 py-4"><Link className="font-semibold text-violet-700 hover:underline" href={`/tickets/${ticket._id}`}>{ticket.title}</Link><p className="mt-1 text-xs text-gray-400">#{ticket._id.slice(-6).toUpperCase()}</p></td>
                    {user?.role === "AGENT" && <td className="px-5 py-4 text-sm text-gray-600">{ticket.createdBy?.name || "Unknown"}</td>}
                    <td className="px-5 py-4 text-sm text-gray-600">{ticket.category}</td>
                    <td className="px-5 py-4 text-sm">{ticket.priority}</td>
                    <td className="px-5 py-4 text-sm">{ticket.status.replace("_", " ")}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">{(user?.role === "AGENT" || ticket.status === "OPEN") && <button type="button" aria-label={`Delete ${ticket.title}`} onClick={() => deleteTicket(ticket._id)} className="rounded p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{pagination.total} ticket{pagination.total === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-3">
          <button type="button" disabled={pagination.page <= 1 || loading} onClick={() => refreshTickets(pagination.page - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => refreshTickets(pagination.page + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}
