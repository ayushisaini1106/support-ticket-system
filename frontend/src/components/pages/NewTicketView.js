"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";
import { getTicketDetailPath, getTicketsPath } from "@/lib/routes";

export default function NewTicketPage() {
  const router = useRouter();
  const user = useAuthUser();
  const ticketsHref = getTicketsPath(user?.role);
  const [form, setForm] = useState({ title: "", description: "", category: "", priority: "MEDIUM" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await api.post("/tickets", form);
      router.replace(
        getTicketDetailPath(user?.role, response.data.data.ticket._id)
      );
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create ticket.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><Link href={ticketsHref} className="text-sm font-medium text-violet-700 hover:underline">← Back to tickets</Link><h1 className="mt-3 text-2xl font-bold text-gray-900">Create a ticket</h1><p className="mt-1 text-sm text-gray-500">Describe the issue so the support team can help.</p></div>
      <form onSubmit={submit} className="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label className="block text-sm font-medium text-gray-700">Title<input required maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="input-field mt-2" /></label>
        <label className="block text-sm font-medium text-gray-700">Description<textarea required maxLength={5000} rows={7} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="input-field mt-2" /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium text-gray-700">Category<input required maxLength={80} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="e.g. Billing, Technical" className="input-field mt-2" /></label>
          <label className="block text-sm font-medium text-gray-700">Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} className="input-field mt-2"><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label>
        </div>
        <div className="flex justify-end gap-3"><Link href={ticketsHref} className="rounded-lg border px-4 py-2.5 text-sm font-semibold text-gray-700">Cancel</Link><button disabled={saving} className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Creating..." : "Create ticket"}</button></div>
      </form>
    </div>
  );
}
