import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Article } from "@/types/article";
import { formatPublishedDate } from "../utils/format";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Card className="h-full">
      <Link href={`/articles/${article.slug}`} className="block">
        <Image
          src={article.featuredImageUrl}
          alt={article.headline}
          width={480}
          height={270}
          unoptimized
          className="aspect-video w-full object-cover"
        />
      </Link>
      <CardContent className="flex flex-col gap-2 pt-3">
        <Badge variant="secondary" className="w-fit">
          {article.category.name}
        </Badge>
        <h3 className="font-heading text-lg leading-snug font-semibold">
          <Link href={`/articles/${article.slug}`} className="hover:underline">
            {article.headline}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{article.shortDescription}</p>
        <p className="text-xs text-muted-foreground">
          {article.author.profileData.displayName ?? article.author.email}
          {" · "}
          {formatPublishedDate(article.publishDate)}
          {" · "}
          {article.metrics.readingTime} min read
        </p>
      </CardContent>
    </Card>
  );
}
