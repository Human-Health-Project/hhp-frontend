"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

/**
 * Shows its children only to a signed-in user. Anyone else is sent to the
 * login page, which brings them back here afterwards (?next=).
 */
export default function RequireAuth({ children }) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || currentUser) return;
    const here = window.location.pathname + window.location.search;
    router.replace(`/login?next=${encodeURIComponent(here)}`);
  }, [loading, currentUser, router]);

  if (loading || !currentUser) {
    return <p className="hhp-require-auth" role="status">Loading…</p>;
  }

  return children;
}
