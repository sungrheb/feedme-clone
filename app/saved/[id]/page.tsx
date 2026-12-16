import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SavedArticleView } from "@/components/saved/saved-article-view";
import type { SavedArticle } from "@/lib/saved/types";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SavedArticlePage(props: PageProps<"/saved/[id]">) {
  const { id } = await props.params;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect(`/auth/login?next=/saved/${encodeURIComponent(id)}`);

  if (!UUID.test(id)) notFound();
  const { data } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, markdown, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6">
      <Link
        href="/saved"
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        ← 저장한 글 목록
      </Link>
      <SavedArticleView article={data as SavedArticle} />
    </main>
  );
}
