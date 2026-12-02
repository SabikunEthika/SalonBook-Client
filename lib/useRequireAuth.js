"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "./auth-client";

export function useRequireAuth() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  return { session, isPending };
}