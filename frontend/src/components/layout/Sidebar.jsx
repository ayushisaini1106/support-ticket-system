
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Ticket,
  Users,
  Settings,
  LifeBuoy,
  LogOut,
  X,
} from "lucide-react";
import { logout } from "@/lib/auth";
import useAuthUser from "@/hooks/useAuthUser";
import {
  getAgentsPath,
  getDashboardPath,
  getLoginPath,
  getTicketsPath,
} from "@/lib/routes";

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthUser();
  const isAgent = user?.role === "AGENT";
  const dashboardHref = getDashboardPath(user?.role);
  const ticketsHref = getTicketsPath(user?.role);
  const agentsHref = getAgentsPath();

  const navigation = [
    {
      label: "OVERVIEW",
      items: [
        { name: "Dashboard", href: dashboardHref, icon: LayoutDashboard },
        {
          name: isAgent ? "All Tickets" : "My Tickets",
          href: ticketsHref,
          icon: Ticket,
        },
      ],
    },
    {
      label: "MANAGEMENT",
      items: [
        ...(isAgent ? [{ name: "Agents", href: agentsHref, icon: Users }] : []),
        { name: "Settings", href: "/settings", icon: Settings },
      ],
    },
  ];

  const handleLogout = () => {
    const loginHref = getLoginPath(user?.role);
    logout();
    router.replace(loginHref);
  };

  // Browser extensions can add attributes to controls before React hydrates.
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col bg-[#171b2e] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-6">
          <Link href={dashboardHref} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#635bff]">
              <LifeBuoy size={21} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                TicketFlow
              </h1>
              <p className="text-[10px] tracking-widest text-gray-400">
                {isAgent ? "AGENT PORTAL" : "USER PORTAL"}
              </p>
            </div>
          </Link>

          <button
            type="button"
            suppressHydrationWarning
            onClick={onClose}
            className="lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7 custom-scrollbar">
          {navigation.map((group) => (
            <div key={group.label} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-gray-500">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== dashboardHref &&
                      pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                        active
                          ? "bg-[#635bff] font-semibold text-white shadow-lg shadow-indigo-950/30"
                          : "text-gray-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      {item.name}
                    </Link>
                  );
                  })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-white/5 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {user?.name || "Loading..."}
              </p>
              <p className="text-xs text-gray-400">
                {user?.role || "USER"}
              </p>
            </div>
          </div>

          <button
            type="button"
            suppressHydrationWarning
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
