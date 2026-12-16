import { BookmarkIcon } from "lucide-react";
import Link from "next/link";

import { DeleteArticleButton } from "@/components/saved/delete-article-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { domainOf, formatSavedAt } from "@/lib/saved/format";
import type { SavedArticle } from "@/lib/saved/types";

export function SavedList({ articles }: { articles: SavedArticle[] }) {
  if (articles.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookmarkIcon />
          </EmptyMedia>
          <EmptyTitle>저장한 글이 없습니다</EmptyTitle>
          <EmptyDescription>
            글을 변환한 뒤 “저장”을 누르면 여기에서 다시 볼 수 있습니다.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/" className={buttonVariants({ size: "sm" })}>
            변환하러 가기
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {articles.map((a) => (
        <li key={a.id}>
          <Card size="sm">
            <CardContent className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <Link
                  href={`/saved/${a.id}`}
                  className="font-medium [overflow-wrap:anywhere] hover:underline"
                >
                  {a.title || a.url}
                </Link>
                <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  {a.author && (
                    <>
                      <span>{a.author}</span>
                      <span aria-hidden>·</span>
                    </>
                  )}
                  <span>{domainOf(a.url)}</span>
                  <span aria-hidden>·</span>
                  <time dateTime={a.updated_at}>
                    {formatSavedAt(a.updated_at)}
                  </time>
                </div>
              </div>
              <DeleteArticleButton id={a.id} title={a.title || a.url} />
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
