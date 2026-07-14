"use client";

import { AppNav } from "./app-nav";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/advertisements", label: "Advertisements" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/reporters", label: "Reporters" },
  { href: "/admin/audit-logs", label: "Audit Logs" },
];

export function AdminNav({ currentUserId }: { currentUserId: string }) {
  return <AppNav links={LINKS} homeHref="/admin" currentUserId={currentUserId} />;
}
