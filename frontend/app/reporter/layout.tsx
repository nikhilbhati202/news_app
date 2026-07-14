import { redirect } from "next/navigation";
import { ReporterNav } from "@/features/auth/components/reporter-nav";
import { getCurrentUser } from "@/lib/session.server";

export default async function ReporterLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  if (user.role !== "NEWS_REPORTER") {
    redirect("/admin");
  }

  return (
    <div className="flex flex-1 flex-col">
      <ReporterNav currentUserId={user.id} />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
