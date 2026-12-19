"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, RefreshCw, Search, UsersRound } from "lucide-react";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";

async function fetchAgents() {
  const response = await api.get("/agents");
  const agentList = response.data?.data?.agents;
  if (!Array.isArray(agentList)) {
    throw new Error("The agent list could not be loaded.");
  }
  return agentList;
}

function getAgentErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Unable to load agents."
  );
}

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = useAuthUser();
  const userRole = user?.role;

  const loadAgents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setAgents(await fetchAgents());
    } catch (requestError) {
      setError(getAgentErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (userRole !== "AGENT") return undefined;

    let active = true;
    fetchAgents()
      .then((agentList) => {
        if (active) setAgents(agentList);
      })
      .catch((requestError) => {
        if (active) setError(getAgentErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userRole]);

  const visibleAgents = agents.filter((agent) => {
    const query = search.trim().toLowerCase();
    return (
      !query ||
      agent.name?.toLowerCase().includes(query) ||
      agent.email?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#29245c] via-[#4839a5] to-[#635bff] p-6 text-white shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[34px] border-white/5" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">
              Management / Team
            </p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Agent directory
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              Find the support teammates available to take ownership of tickets.
            </p>
          </div>

          <div className="flex min-w-40 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15">
              <UsersRound size={20} />
            </span>
            <span>
              <span className="block text-2xl font-bold leading-none">
                {loading ? "—" : agents.length}
              </span>
              <span className="mt-1 block text-xs text-violet-100">
                Support agents
              </span>
            </span>
          </div>
        </div>
      </section>

      {user && userRole !== "AGENT" ? (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          This directory is only available to agent accounts. Ask an
          administrator to promote your account, then sign in again.
        </p>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Your support team
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {loading
                  ? "Loading available agents..."
                  : `${visibleAgents.length} agent${visibleAgents.length === 1 ? "" : "s"} available`}
              </p>
            </div>

            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search agents</span>
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or email"
                className="input-field"
                style={{ paddingLeft: "40px" }}
              />
            </label>
          </div>

          {error ? (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center"
            >
              <p className="text-sm text-red-700">{error}</p>
              <button
                type="button"
                onClick={loadAgents}
                className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="h-12 w-12 rounded-full bg-gray-100" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-2/5 rounded bg-gray-100" />
                    <div className="h-3 w-3/5 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleAgents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <UsersRound size={22} />
              </span>
              <h3 className="mt-4 font-semibold text-gray-900">
                {agents.length === 0 ? "No agents yet" : "No matching agents"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {agents.length === 0
                  ? "Agent accounts will appear here when they are created."
                  : "Try searching with a different name or email."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleAgents.map((agent) => {
                const isCurrentUser =
                  String(agent._id) === String(user?.id || user?._id);

                return (
                  <article
                    key={agent._id}
                    className="group rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 text-lg font-bold text-violet-700">
                          {agent.name?.charAt(0)?.toUpperCase() || "A"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900">
                            {agent.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-gray-500">
                            Support agent
                          </p>
                        </div>
                      </div>
                      {isCurrentUser && (
                        <span className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
                          You
                        </span>
                      )}
                    </div>

                    <div className="mt-5 border-t border-gray-100 pt-4">
                      <a
                        href={`mailto:${agent.email}`}
                        className="flex min-w-0 items-center gap-2 text-sm text-gray-600 transition hover:text-violet-700"
                      >
                        <Mail size={16} className="shrink-0 text-gray-400" />
                        <span className="truncate">{agent.email}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
