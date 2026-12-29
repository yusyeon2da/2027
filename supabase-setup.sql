-- Run this in Supabase Dashboard > SQL Editor.
-- Each character_id is unique, so two visitors cannot claim the same character.
create table if not exists public.new_year_wishes (
  character_id integer primary key check (character_id between 1 and 30),
  nickname text not null check (char_length(trim(nickname)) between 1 and 12),
  wish text not null check (char_length(trim(wish)) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.new_year_wishes enable row level security;

-- Public visitors can read all submitted wishes.
create policy "Anyone can read wishes"
on public.new_year_wishes for select
to anon, authenticated
using (true);

-- Public visitors can submit a wish. Primary key prevents duplicate character claims.
create policy "Anyone can submit a wish"
on public.new_year_wishes for insert
to anon, authenticated
with check (
  character_id between 1 and 30
  and char_length(trim(nickname)) between 1 and 12
  and char_length(trim(wish)) between 1 and 80
);

-- No public update/delete policies are created intentionally.
