"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import { getToken, getUser } from "@/lib/auth";

function AgentPortalGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage =
    pathname === "/agent/login" || pathname === "/agent/register";

  useEffect(() => {
    if (isAuthPage) return;

    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      router.replace("/agent/login");
      return;
    }

    if (user.role !== "AGENT") {
      router.replace("/user/dashboard");
    }
  }, [isAuthPage, router]);

  if (isAuthPage) {
    return children;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function AgentLayout({ children }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <AgentPortalGuard>{children}</AgentPortalGuard>
    </Suspense>
  );
}
