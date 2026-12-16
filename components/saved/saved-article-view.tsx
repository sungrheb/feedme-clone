import { MarkdownView } from "@/components/convert/markdown-view";
import { ExportButtons } from "@/components/convert/export-buttons";
import { SendToLlm } from "@/components/convert/send-to-llm";
import { DeleteArticleButton } from "@/components/saved/delete-article-button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { formatSavedAt } from "@/lib/saved/format";
import type { SavedArticle } from "@/lib/saved/types";

export function SavedArticleView({ article }: { article: SavedArticle }) {
  return (
    <Card>
      <CardHeader className="gap-3 border-b">
        <h1 className="font-heading text-xl leading-snug font-medium [overflow-wrap:anywhere]">
          {article.title || article.url}
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          {article.author && (
            <>
              <span>{article.author}</span>
              <span aria-hidden>·</span>
            </>
          )}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 [overflow-wrap:anywhere]"
          >
            {article.url}
          </a>
          <span aria-hidden>·</span>
          <time dateTime={article.updated_at}>
            {formatSavedAt(article.updated_at)} 저장
          </time>
        </div>
        <div className="flex flex-wrap gap-2">
          <ExportButtons
            title={article.title}
            url={article.url}
            markdown={article.markdown}
          />
          <DeleteArticleButton
            id={article.id}
            title={article.title || article.url}
            redirectTo="/saved"
          />
        </div>
      </CardHeader>
      <CardContent className="sm:max-h-[560px] sm:overflow-y-auto">
        <MarkdownView markdown={article.markdown} />
      </CardContent>
      <CardFooter className="flex-col items-stretch border-t bg-muted/50">
        <SendToLlm markdown={article.markdown} />
      </CardFooter>
    </Card>
  );
}
