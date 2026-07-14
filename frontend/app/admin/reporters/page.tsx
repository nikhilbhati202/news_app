import { ReportersTable } from "@/features/reporters/components/reporters-table";

export const metadata = { title: "Reporters" };

export default function ReportersPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Reporters</h1>
        <p className="text-muted-foreground">
          Provision News Reporter accounts and manage their access.
        </p>
      </div>
      <ReportersTable />
    </div>
  );
}
