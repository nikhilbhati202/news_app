import { getCurrentUser } from "@/lib/session.server";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Super Admin Dashboard</h1>
      <p className="text-muted-foreground">
        Signed in as {user?.email}. Statistics, pending reviews, and quick actions land
        in Phases 5-8 as their underlying modules are built.
      </p>
    </div>
  );
}
