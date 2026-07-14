import "server-only";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

// Called by the backend right after an article publishes (ArticlesService /
// ArticlesPublishProcessor) so ISR-cached public pages refresh immediately
// instead of waiting out their time-based revalidate window.
export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const tag = request.nextUrl.searchParams.get("tag");

  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ revalidated: false, message: "Invalid secret." }, { status: 401 });
  }
  if (!tag) {
    return NextResponse.json({ revalidated: false, message: "Missing tag." }, { status: 400 });
  }

  revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: true, tag });
}
