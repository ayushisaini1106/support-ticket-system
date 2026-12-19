import { Suspense } from "react";
import DashboardLayout from "@/components/dashboard/layout";

export default function Layout({ children }) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading...</div>}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
