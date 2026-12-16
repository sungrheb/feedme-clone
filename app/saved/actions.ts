"use server";

import { normalizeSavedUrl } from "@/lib/saved/normalize-url";
import { createClient } from "@/lib/supabase/server";

export type SaveResult =
  | { status: "saved"; id: string }
  | { status: "unauthenticated" }
  | { status: "error" };

export type DeleteResult =
  | { status: "deleted" }
  | { status: "unauthenticated" }
  | { status: "error" };

export async function saveArticle(input: {
  url: string;
  title: string;
  author: string;
  markdown: string;
}): Promise<SaveResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return { status: "unauthenticated" };

  if (!/^https?:\/\//i.test(input.url) || !input.markdown.trim()) {
    return { status: "error" };
  }

  const { data, error } = await supabase.rpc("save_article", {
    p_url: normalizeSavedUrl(input.url),
    p_title: input.title,
    p_author: input.author,
    p_markdown: input.markdown,
  });
  if (error || typeof data !== "string") return { status: "error" };
  return { status: "saved", id: data };
}

export async function deleteArticle(id: string): Promise<DeleteResult> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return { status: "unauthenticated" };

  // RLS가 본인 항목만 지우게 한다. 지워진 행이 없으면 실패로 본다.
  const { data, error } = await supabase
    .from("saved_articles")
    .delete()
    .eq("id", id)
    .select("id");
  if (error || !data || data.length === 0) return { status: "error" };
  return { status: "deleted" };
}
