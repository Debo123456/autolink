-- Enable UUID extension if needed
create extension if not exists "uuid-ossp";

-- Create tables
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  parish text,
  created_at timestamp with time zone default now()
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  listing_type text not null check (listing_type in ('have','need')),
  title text not null,
  description text,
  make text,
  model text,
  year text,
  condition text check (condition in ('new','used','refurb')),
  price numeric,
  currency text default 'JMD',
  parish text,
  images jsonb default '[]'::jsonb,
  status text default 'active', -- active/sold/closed
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  message text not null,
  price_offer numeric, -- optional offer
  created_at timestamp with time zone default now()
);

create table favorites (
  user_id uuid references profiles(id) on delete cascade,
  listing_id uuid references listings(id) on delete cascade,
  created_at timestamp with time zone default now(),
  primary key (user_id, listing_id)
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  reporter_id uuid references profiles(id) on delete cascade,
  reason text,
  created_at timestamp with time zone default now()
);

-- Storage bucket for listing images will be 'listing-images'
-- 
-- STORAGE CONFIGURATION (Apply in Supabase UI):
-- 1. Create bucket: 'listing-images'
-- 2. Enable public read access
-- 3. Set RLS policy: Authenticated users can upload only to path 'user-{uid}/*'
-- 4. Recommend using signed URLs for listing images we show publicly
--
-- Storage Policy (paste in Supabase UI):
-- CREATE POLICY "Users can upload to own folder" ON storage.objects
-- FOR INSERT WITH CHECK (bucket_id = 'listing-images' AND auth.uid()::text = (storage.foldername(name))[1]);
--
-- CREATE POLICY "Public can view images" ON storage.objects
-- FOR SELECT USING (bucket_id = 'listing-images');

-- RLS:
alter table profiles enable row level security;
alter table listings enable row level security;
alter table comments enable row level security;
alter table favorites enable row level security;
alter table reports enable row level security;

-- Policies:
-- profiles: user can read all, insert own, update only own
create policy "profiles_read_all" on profiles for select using (true);
create policy "profiles_insert_own" on profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

-- listings: anyone can read, only owner can insert/update/delete
create policy "listings_read_all" on listings for select using (true);
create policy "listings_insert_own" on listings for insert with check (auth.uid() = user_id);
create policy "listings_update_own" on listings for update using (auth.uid() = user_id);
create policy "listings_delete_own" on listings for delete using (auth.uid() = user_id);

-- comments: read all; insert/update/delete by owner
create policy "comments_read_all" on comments for select using (true);
create policy "comments_insert_own" on comments for insert with check (auth.uid() = user_id);
create policy "comments_update_own" on comments for update using (auth.uid() = user_id);
create policy "comments_delete_own" on comments for delete using (auth.uid() = user_id);

-- favorites: only owner can write; read own
create policy "favorites_read_own" on favorites for select using (auth.uid() = user_id);
create policy "favorites_write_own" on favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- reports: insert by any authenticated; read only by server role (no select policy)
create policy "reports_insert_auth" on reports for insert with check (auth.uid() is not null);
