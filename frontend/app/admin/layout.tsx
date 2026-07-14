import { redirect } from "next/navigation";
import { AdminNav } from "@/features/auth/components/admin-nav";
import { getCurrentUser } from "@/lib/session.server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  if (user.role !== "SUPER_ADMIN") {
    redirect("/reporter");
  }

  return (
    <div className="flex flex-1 flex-col">
      <AdminNav currentUserId={user.id} />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
