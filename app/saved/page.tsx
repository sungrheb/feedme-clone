import { redirect } from "next/navigation";

import { SavedList } from "@/components/saved/saved-list";
import type { SavedArticle } from "@/lib/saved/types";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "내가 저장한 글" };

export default async function SavedPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/auth/login?next=/saved");

  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, markdown, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        내가 저장한 글
      </h1>
      <SavedList articles={(data ?? []) as SavedArticle[]} />
    </main>
  );
}
