"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Search } from "lucide-react";
import api from "@/lib/api";
import useAuthUser from "@/hooks/useAuthUser";
import { logout } from "@/lib/auth";
import {
  getLoginPath,
  getTicketDetailPath,
  getTicketsPath,
} from "@/lib/routes";

export default function Topbar({ onMenuClick }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthUser();
  const searchQuery = searchParams.get("search") || "";
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [lastSeenId, setLastSeenId] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/notifications")
      .then((response) => {
        if (!active) return;
        setNotifications(response.data.data.notifications);
        setLastSeenId(localStorage.getItem("ticketflow:last-seen-notification") || "");
      })
      .catch((error) => {
        if (active) {
          setNotificationError(
            error.response?.data?.message || "Unable to load notifications."
          );
        }
      })
      .finally(() => {
        if (active) setNotificationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("search") || "").trim();

    const ticketsHref = getTicketsPath(user?.role);
    router.push(
      value ? `${ticketsHref}?search=${encodeURIComponent(value)}` : ticketsHref
    );
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  const toggleNotifications = async () => {
    const opening = !notificationsOpen;
    setNotificationsOpen(opening);
    setProfileOpen(false);

    if (!opening) return;

    setNotificationsLoading(true);
    setNotificationError("");
    try {
      const response = await api.get("/notifications");
      const latestNotifications = response.data.data.notifications;
      setNotifications(latestNotifications);

      const latestId = latestNotifications[0]?.id;
      if (latestId) {
        localStorage.setItem("ticketflow:last-seen-notification", latestId);
        setLastSeenId(latestId);
      }
    } catch (error) {
      setNotificationError(
        error.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleSignOut = () => {
    const loginHref = getLoginPath(user?.role);
    logout();
    router.replace(loginHref);
  };

  const hasUnreadNotifications =
    notifications.length > 0 && notifications[0].id !== lastSeenId;

  // Browser extensions can add attributes to controls before React hydrates.
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e9ebf2] bg-white px-5 md:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          suppressHydrationWarning
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 sm:flex"
        >
          <Search size={17} className="shrink-0 text-gray-400" />
          <input
            key={searchQuery}
            name="search"
            defaultValue={searchQuery}
            suppressHydrationWarning
            placeholder="Search tickets..."
            aria-label="Search tickets"
            className="w-40 bg-transparent text-sm outline-none md:w-64"
          />
          <button
            type="submit"
            suppressHydrationWarning
            className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500 hover:bg-gray-200"
            aria-label="Submit ticket search"
          >
            Enter
          </button>
        </form>

        <h2 className="text-sm font-semibold text-gray-800 sm:hidden">
          TicketFlow
        </h2>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <div className="relative">
          <button
            type="button"
            suppressHydrationWarning
            onClick={toggleNotifications}
            className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100"
            aria-label={
              hasUnreadNotifications
                ? `Notifications, ${notifications.length} recent updates`
                : "Notifications"
            }
            aria-expanded={notificationsOpen}
          >
            <Bell size={20} />
            {hasUnreadNotifications && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </button>

          {notificationsOpen && (
            <section
              aria-label="Recent ticket notifications"
              className="absolute right-0 top-full z-50 mt-3 w-[min(90vw,380px)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <h3 className="font-semibold text-gray-900">Recent updates</h3>
                <Link
                  href={getTicketsPath(user?.role)}
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-semibold text-violet-700 hover:underline"
                >
                  View tickets
                </Link>
              </div>

              {notificationsLoading ? (
                <p className="p-4 text-sm text-gray-500">Loading updates...</p>
              ) : notificationError ? (
                <p role="alert" className="p-4 text-sm text-red-600">
                  {notificationError}
                </p>
              ) : notifications.length === 0 ? (
                <p className="p-5 text-sm text-gray-500">
                  No new ticket updates.
                </p>
              ) : (
                <ul className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => {
                          setNotificationsOpen(false);
                          router.push(
                            getTicketDetailPath(
                              user?.role,
                              notification.ticketId
                            )
                          );
                        }}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50"
                      >
                        <span className="block truncate text-sm font-semibold text-gray-800">
                          {notification.ticketTitle}
                        </span>
                        <span className="mt-1 block text-sm text-gray-600">
                          {notification.actorName}: {notification.message}
                        </span>
                        <time className="mt-1 block text-xs text-gray-400">
                          {new Date(notification.createdAt).toLocaleString()}
                        </time>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-gray-50"
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eeeaff] text-sm font-bold text-[#635bff]">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </span>
            <span className="hidden sm:block">
              <span className="block max-w-32 truncate text-sm font-semibold text-gray-800">
                {user?.name || "User"}
              </span>
              <span className="block text-xs text-gray-400">
                {user?.role || "USER"}
              </span>
            </span>
            <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
              <div className="border-b border-gray-100 px-3 py-2">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {user?.name || "User"}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {user?.email || ""}
                </p>
                <p className="mt-1 text-xs font-medium text-violet-700">
                  {user?.role || "USER"}
                </p>
              </div>
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleSignOut}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
