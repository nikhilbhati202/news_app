"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/hooks/use-auth";

export function LogoutButton() {
  const router = useRouter();
  const logout = useLogout();

  return (
    <Button
      variant="outline"
      disabled={logout.isPending}
      onClick={async () => {
        await logout.mutateAsync();
        router.push("/login");
        router.refresh();
      }}
    >
      {logout.isPending ? "Signing out..." : "Sign out"}
    </Button>
  );
}
