import { Badge } from "@/components/ui/badge";
import type { ArticleStatus } from "@/types/article";

const VARIANTS: Record<ArticleStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  DRAFT: { label: "Draft", variant: "outline" },
  PENDING_APPROVAL: { label: "Pending Approval", variant: "secondary" },
  APPROVED: { label: "Approved", variant: "secondary" },
  REJECTED: { label: "Rejected", variant: "destructive" },
  PUBLISHED: { label: "Published", variant: "default" },
  SCHEDULED: { label: "Scheduled", variant: "secondary" },
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  const { label, variant } = VARIANTS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
