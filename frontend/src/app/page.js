"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUser } from "@/lib/auth";
import { getDashboardPath } from "@/lib/routes";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || !user) {
      router.replace("/user/login");
      return;
    }

    router.replace(getDashboardPath(user.role));
  }, [router]);

  return (
    <main className="p-8 text-sm text-gray-500">
      Opening your dashboard...
    </main>
  );
}
