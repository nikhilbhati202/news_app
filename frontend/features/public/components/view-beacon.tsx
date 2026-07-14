"use client";

import { useEffect, useRef } from "react";
import { publicArticlesService } from "@/services/articles.service";

// Fires once per real page load, decoupled from the ISR-cached article fetch
// (see ArticlesService.getPublicBySlug / recordView on the backend).
export function ViewBeacon({ slug }: { slug: string }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    void publicArticlesService.recordView(slug);
  }, [slug]);

  return null;
}
