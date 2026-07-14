import { Badge } from "@/components/ui/badge";
import type { Advertisement } from "@/types/advertisement";

export function AdvertisementStatusBadge({ ad }: { ad: Advertisement }) {
  if (!ad.isActive) {
    return <Badge variant="outline">Disabled</Badge>;
  }

  // Client-only dashboard cell reading wall-clock time to label schedule state;
  // no SSR/hydration involved, so the impurity the lint rule guards against doesn't apply here.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const start = new Date(ad.scheduleStart).getTime();
  const end = new Date(ad.scheduleEnd).getTime();

  if (now < start) return <Badge variant="secondary">Scheduled</Badge>;
  if (now > end) return <Badge variant="outline">Expired</Badge>;
  return <Badge variant="default">Live</Badge>;
}
