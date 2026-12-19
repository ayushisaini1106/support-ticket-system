"use client";

import { useParams } from "next/navigation";
import RoleRedirect from "@/components/RoleRedirect";

export default function TicketDetailRedirectPage() {
  const { id } = useParams();
  return <RoleRedirect subPath={`/tickets/${id}`} />;
}
