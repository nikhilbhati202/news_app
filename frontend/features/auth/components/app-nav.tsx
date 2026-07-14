"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { LogoutButton } from "./logout-button";

export interface NavLink {
  href: string;
  label: string;
}

export function AppNav({
  links,
  homeHref,
  currentUserId,
}: {
  links: NavLink[];
  homeHref: string;
  currentUserId: string;
}) {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between border-b px-6 py-3">
      <nav className="flex items-center gap-1">
        {links.map((link) => {
          const active =
            link.href === homeHref ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-2">
        <NotificationBell currentUserId={currentUserId} />
        <LogoutButton />
      </div>
    </header>
  );
}
