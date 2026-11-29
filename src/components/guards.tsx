"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { LoadingScreen, SetupScreen } from "@/components/ui";

export function RequireUser({ children }: { children: ReactNode }) {
  const { user, ready, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && configured && !user) router.replace("/connexion");
  }, [ready, configured, user, router]);

  if (!configured) return <SetupScreen />;
  if (!ready || !user) return <LoadingScreen />;
  return children;
}
