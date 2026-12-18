"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState("");
  const user = useAuthUser();

  useEffect(() => {
    if (user?.role !== "AGENT") return;

    api.get("/agents")
      .then((response) => setAgents(response.data.data.agents))
      .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load agents."));
  }, [user?.role]);

  return (
    <div className="space-y-6">
      <div><p className="text-sm text-gray-500">Management / Agents</p><h1 className="mt-1 text-2xl font-bold text-gray-900">Agents</h1><p className="mt-1 text-sm text-gray-500">Support agents available for ticket assignments.</p></div>
      {user?.role !== "AGENT" ? (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This directory is only available to agent accounts. Ask an administrator to promote your account, then sign in again.
        </p>
      ) : error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <article key={agent._id} className="flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">{agent.name.charAt(0).toUpperCase()}</div>
              <div><h2 className="font-semibold text-gray-900">{agent.name}</h2><p className="text-sm text-gray-500">{agent.email}</p></div>
            </article>
          ))}
          {agents.length === 0 && <p className="text-sm text-gray-500">No agents are registered yet.</p>}
        </div>
      )}
    </div>
  );
}
