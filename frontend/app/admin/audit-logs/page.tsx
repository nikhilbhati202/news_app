import { AuditLogTable } from "@/features/audit-log/components/audit-log-table";

export const metadata = { title: "Audit Logs" };

export default function AuditLogsPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Audit Logs</h1>
        <p className="text-muted-foreground">
          Append-only trail of security-sensitive actions (SRS §13).
        </p>
      </div>
      <AuditLogTable />
    </div>
  );
}
