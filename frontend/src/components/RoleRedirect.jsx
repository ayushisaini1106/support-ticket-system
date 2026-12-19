"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getToken, getUser } from "@/lib/auth";
import { getRolePrefix } from "@/lib/routes";

export default function RoleRedirect({ subPath, requireAgent = false }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      router.replace(requireAgent ? "/agent/login" : "/user/login");
      return;
    }

    const prefix = getRolePrefix(user.role);
    const targetPath =
      requireAgent && user.role !== "AGENT"
        ? "/user/dashboard"
        : `${prefix}${subPath}`;

    const query = searchParams.toString();
    router.replace(query ? `${targetPath}?${query}` : targetPath);
  }, [router, searchParams, subPath, requireAgent]);

  return (
    <main className="flex min-h-[40vh] items-center justify-center p-8 text-sm text-gray-500">
      Redirecting...
    </main>
  );
}
