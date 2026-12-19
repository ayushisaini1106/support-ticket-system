"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/layout";
import { getToken, getUser } from "@/lib/auth";

function UserPortalGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthPage =
    pathname === "/user/login" || pathname === "/user/register";

  useEffect(() => {
    if (isAuthPage) return;

    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      router.replace("/user/login");
      return;
    }

    if (user.role === "AGENT") {
      router.replace("/agent/dashboard");
    }
  }, [isAuthPage, router]);

  if (isAuthPage) {
    return children;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function UserLayout({ children }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <UserPortalGuard>{children}</UserPortalGuard>
    </Suspense>
  );
}
