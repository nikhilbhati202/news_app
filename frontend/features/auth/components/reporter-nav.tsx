"use client";

import { AppNav } from "./app-nav";

const LINKS = [
  { href: "/reporter", label: "Dashboard" },
  { href: "/reporter/articles", label: "Articles" },
  { href: "/reporter/messages", label: "Messages" },
];

export function ReporterNav({ currentUserId }: { currentUserId: string }) {
  return <AppNav links={LINKS} homeHref="/reporter" currentUserId={currentUserId} />;
}
