-- Saved articles: converted Markdown snapshots, owner-only access.
create table public.saved_articles (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null default '',
  author text not null default '',
  markdown text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, url)
);

create index saved_articles_user_updated_idx
  on public.saved_articles (user_id, updated_at desc);

alter table public.saved_articles enable row level security;

create policy "Users can view their own saved articles"
  on public.saved_articles for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert their own saved articles"
  on public.saved_articles for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users can update their own saved articles"
  on public.saved_articles for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

create policy "Users can delete their own saved articles"
  on public.saved_articles for delete
  to authenticated
  using ( (select auth.uid()) = user_id );

-- Saving goes through save_article(); direct writes only touch the content columns.
revoke all on public.saved_articles from anon, authenticated;
grant select, delete on public.saved_articles to authenticated;
grant insert (url, title, author, markdown) on public.saved_articles to authenticated;
grant update (title, author, markdown, updated_at) on public.saved_articles to authenticated;

-- Save a snapshot; saving the same url again overwrites the existing row.
create function public.save_article(
  p_url text,
  p_title text,
  p_author text,
  p_markdown text
)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.saved_articles (url, title, author, markdown)
  values (p_url, p_title, p_author, p_markdown)
  on conflict (user_id, url) do update
    set title = excluded.title,
        author = excluded.author,
        markdown = excluded.markdown,
        updated_at = now()
  returning id;
$$;

revoke execute on function public.save_article(text, text, text, text) from public, anon;
grant execute on function public.save_article(text, text, text, text) to authenticated;
