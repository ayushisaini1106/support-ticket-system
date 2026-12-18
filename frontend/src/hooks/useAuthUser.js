"use client";

import { useSyncExternalStore } from "react";
import { getUser, subscribeToAuthChanges } from "@/lib/auth";

export default function useAuthUser() {
  return useSyncExternalStore(subscribeToAuthChanges, getUser, () => null);
}
