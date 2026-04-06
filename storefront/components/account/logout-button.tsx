"use client";

import { Button } from "@/components/ui/button";
import { useLogoutAction } from "@/components/account/use-logout-action";

export function LogoutButton() {
  const { isPending, logout } = useLogoutAction();

  return (
    <Button disabled={isPending} onClick={logout} size="lg">
      {isPending ? "Çıkış yapılıyor..." : "Çıkış yap"}
    </Button>
  );
}
