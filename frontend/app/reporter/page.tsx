import { getCurrentUser } from "@/lib/session.server";

export const metadata = { title: "Reporter Dashboard" };

export default async function ReporterDashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Reporter Dashboard</h1>
      <p className="text-muted-foreground">
        Signed in as {user?.email}. Messaging and notifications land in Phases 7-8.
      </p>
    </div>
  );
}
