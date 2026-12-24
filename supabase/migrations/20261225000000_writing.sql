create table public.writing_members (
  email text primary key check (email = lower(btrim(email)) and length(email) between 3 and 254),
  role text not null check (role in ('owner', 'contributor')),
  created_at timestamptz not null default now()
);

alter table public.writing_members enable row level security;
grant select, insert, delete on public.writing_members to authenticated;

create function public.is_writing_owner()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.writing_members
    where email = lower(auth.jwt() ->> 'email') and role = 'owner'
  );
$$;

create function public.is_writing_member()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.writing_members
    where email = lower(auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.is_writing_owner() from public;
revoke all on function public.is_writing_member() from public;
grant execute on function public.is_writing_owner() to authenticated;
grant execute on function public.is_writing_member() to authenticated;

create policy "Members can see their own approval"
on public.writing_members for select to authenticated
using (email = lower(auth.jwt() ->> 'email') or public.is_writing_owner());

create policy "Owners can approve contributors"
on public.writing_members for insert to authenticated
with check (public.is_writing_owner() and role = 'contributor');

create policy "Owners can revoke contributors"
on public.writing_members for delete to authenticated
using (public.is_writing_owner() and role = 'contributor');

create table public.writing_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id),
  author_name text not null check (length(btrim(author_name)) between 1 and 80),
  kind text not null check (kind in ('blog', 'social')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  title text not null default '' check (length(title) <= 160 and (kind <> 'blog' or length(btrim(title)) > 0)),
  summary text not null default '' check (length(summary) <= 300),
  body jsonb not null check (octet_length(body::text) <= 100000),
  link_url text check (link_url is null or length(link_url) <= 2048),
  image_path text,
  image_alt text not null default '' check (length(image_alt) <= 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  check ((status = 'published') = (published_at is not null))
);

create index writing_posts_published_idx on public.writing_posts (kind, published_at desc)
where status = 'published';
create index writing_posts_author_idx on public.writing_posts (author_id, updated_at desc);
alter table public.writing_posts enable row level security;
grant select on public.writing_posts to anon, authenticated;
grant insert, update, delete on public.writing_posts to authenticated;

create policy "Published posts are public"
on public.writing_posts for select to anon, authenticated
using (status = 'published');

create policy "Members can read their own posts and owners can read all"
on public.writing_posts for select to authenticated
using (public.is_writing_member() and (author_id = auth.uid() or public.is_writing_owner()));

create policy "Members can create their own posts"
on public.writing_posts for insert to authenticated
with check (
  public.is_writing_member() and author_id = auth.uid()
  and (image_path is null or split_part(image_path, '/', 1) = auth.uid()::text)
);

create policy "Members can edit their own posts and owners can edit all"
on public.writing_posts for update to authenticated
using (public.is_writing_member() and (author_id = auth.uid() or public.is_writing_owner()))
with check (
  public.is_writing_owner()
  or (
    public.is_writing_member() and author_id = auth.uid()
    and (image_path is null or split_part(image_path, '/', 1) = auth.uid()::text)
  )
);

create policy "Members can delete their own posts and owners can delete all"
on public.writing_posts for delete to authenticated
using (public.is_writing_member() and (author_id = auth.uid() or public.is_writing_owner()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('writing-images', 'writing-images', false, 4194304, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = false, file_size_limit = 4194304,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Readable post images"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'writing-images'
  and exists (select 1 from public.writing_posts where image_path = storage.objects.name)
);

create policy "Members can upload their own images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'writing-images' and public.is_writing_member()
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Members can delete their own images and owners can delete all"
on storage.objects for delete to authenticated
using (
  bucket_id = 'writing-images' and public.is_writing_member()
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_writing_owner())
);
