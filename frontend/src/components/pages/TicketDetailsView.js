"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";
import { getTicketsPath } from "@/lib/routes";

const emptyForm = { title: "", description: "", category: "", priority: "MEDIUM", status: "OPEN" };

export default function TicketDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const user = useAuthUser();
  const ticketsHref = getTicketsPath(user?.role);
  const [ticket, setTicket] = useState(null);
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [agentId, setAgentId] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTicket = useCallback(async () => {
    try {
      const response = await api.get(`/tickets/${id}`);
      const currentTicket = response.data.data.ticket;
      setTicket(currentTicket);
      setForm({
        title: currentTicket.title,
        description: currentTicket.description,
        category: currentTicket.category,
        priority: currentTicket.priority,
        status: currentTicket.status,
      });
      setAgentId(currentTicket.assignedAgent?._id || "");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load this ticket.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    api.get(`/tickets/${id}`)
      .then((response) => {
        if (!active) return;
        const currentTicket = response.data.data.ticket;
        setTicket(currentTicket);
        setForm({
          title: currentTicket.title,
          description: currentTicket.description,
          category: currentTicket.category,
          priority: currentTicket.priority,
          status: currentTicket.status,
        });
        setAgentId(currentTicket.assignedAgent?._id || "");
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load this ticket.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (user?.role === "AGENT") {
      api.get("/agents")
        .then((response) => setAgents(response.data.data.agents))
        .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load agents."));
    }
  }, [user]);

  const updateTicket = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload =
        user?.role === "AGENT"
          ? form
          : {
              title: form.title,
              description: form.description,
              category: form.category,
              priority: form.priority,
            };
      await api.patch(`/tickets/${id}`, payload);
      await loadTicket();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update ticket.");
    } finally {
      setSaving(false);
    }
  };

  const assignTicket = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.patch(`/tickets/${id}/assign`, { agentId });
      await loadTicket();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to assign this ticket.");
    } finally {
      setSaving(false);
    }
  };

  const addComment = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post(`/tickets/${id}/comments`, { message: comment });
      setComment("");
      await loadTicket();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add comment.");
    } finally {
      setSaving(false);
    }
  };

  const deleteTicket = async () => {
    if (!window.confirm("Delete this ticket? This cannot be undone.")) return;
    try {
      await api.delete(`/tickets/${id}`);
      router.replace(ticketsHref);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete ticket.");
    }
  };

  if (loading) return <p className="p-10 text-center text-sm text-gray-500">Loading ticket...</p>;
  if (!ticket) return <div className="space-y-4"><p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error || "Ticket not found."}</p><Link href={ticketsHref} className="text-sm font-semibold text-violet-700">Back to tickets</Link></div>;

  const isAgent = user?.role === "AGENT";
  const canEdit = isAgent || (ticket.createdBy?._id === user?.id && ticket.status === "OPEN");
  const timeline = ticket.activity || [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div><Link href={ticketsHref} className="text-sm font-medium text-violet-700 hover:underline">← Back to tickets</Link><div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wide text-gray-400">Ticket #{ticket._id.slice(-6).toUpperCase()}</p><h1 className="mt-1 text-2xl font-bold text-gray-900">{ticket.title}</h1></div><div className="flex items-center gap-2"><span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold">{ticket.status.replace("_", " ")}</span>{(isAgent || (ticket.createdBy?._id === user?.id && ticket.status === "OPEN")) && <button type="button" onClick={deleteTicket} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">Delete</button>}</div></div></div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <form onSubmit={updateTicket} className="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between"><h2 className="font-bold text-gray-900">Ticket details</h2><p className="text-xs text-gray-400">Updated {new Date(ticket.updatedAt).toLocaleString()}</p></div>
            <label className="block text-sm font-medium text-gray-700">Title<input disabled={!canEdit} required maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="input-field mt-2 disabled:bg-gray-50" /></label>
            <label className="block text-sm font-medium text-gray-700">Description<textarea disabled={!canEdit} required maxLength={5000} rows={6} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="input-field mt-2 disabled:bg-gray-50" /></label>
            <div className="grid gap-5 sm:grid-cols-3">
              <label className="block text-sm font-medium text-gray-700">Category<input disabled={!canEdit} required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="input-field mt-2 disabled:bg-gray-50" /></label>
              <label className="block text-sm font-medium text-gray-700">Priority<select disabled={!canEdit} value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} className="input-field mt-2 disabled:bg-gray-50"><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label>
              {isAgent && <label className="block text-sm font-medium text-gray-700">Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="input-field mt-2"><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="CLOSED">Closed</option></select></label>}
            </div>
            {canEdit && <div className="flex justify-end"><button disabled={saving} className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save changes"}</button></div>}
          </form>

          <section className="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <div><h2 className="font-bold text-gray-900">Comments & activity</h2><p className="mt-1 text-sm text-gray-500">Updates and replies for this ticket.</p></div>
            <form onSubmit={addComment} className="space-y-3"><label htmlFor="comment" className="sr-only">Add a comment</label><textarea id="comment" required maxLength={1000} rows={3} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Write a comment..." className="input-field" /><div className="flex justify-end"><button disabled={saving} className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Add comment</button></div></form>
            <ol className="space-y-4 border-l border-gray-200 pl-5">
              {timeline.map((item) => (
                <li key={item._id} className="relative"><span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-violet-500 ring-4 ring-white" /><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-gray-800">{item.user?.name || "User"} <span className="font-normal text-gray-500">{item.action === "COMMENT" ? "commented" : item.action.toLowerCase().replace("_", " ")}</span></p><time className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</time></div><p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">{item.message}</p></li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-900">Ticket information</h2>
          <dl className="space-y-4 text-sm"><div><dt className="text-gray-400">Created by</dt><dd className="mt-1 font-medium text-gray-800">{ticket.createdBy?.name || "Unknown"}</dd></div><div><dt className="text-gray-400">Assigned agent</dt><dd className="mt-1 font-medium text-gray-800">{ticket.assignedAgent?.name || "Unassigned"}</dd></div><div><dt className="text-gray-400">Created</dt><dd className="mt-1 font-medium text-gray-800">{new Date(ticket.createdAt).toLocaleString()}</dd></div></dl>
          {isAgent && <form onSubmit={assignTicket} className="space-y-3 border-t border-gray-100 pt-4"><label className="block text-sm font-medium text-gray-700">Assign to agent<select required value={agentId} onChange={(event) => setAgentId(event.target.value)} className="input-field mt-2"><option value="">Select an agent</option>{agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select></label><button disabled={saving || !agentId} className="w-full rounded-lg border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-700 disabled:opacity-50">Assign ticket</button></form>}
        </aside>
      </div>
    </div>
  );
}
