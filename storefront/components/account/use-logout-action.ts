"use client";

import { useTransition } from "react";

export function useLogoutAction() {
  const [isPending, startTransition] = useTransition();

  function logout() {
    startTransition(async () => {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });

      if (!response.ok) {
        return;
      }

      window.location.reload();
    });
  }

  return {
    isPending,
    logout,
  };
}
