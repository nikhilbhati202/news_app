export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actor: { id: string; email: string; role: string } | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
}
