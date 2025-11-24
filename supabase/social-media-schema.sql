-- Social Media Posts Tracking Table
create table social_media_posts (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  platform text not null check (platform in ('facebook', 'instagram', 'twitter', 'linkedin')),
  post_id text, -- External platform post ID
  content text not null,
  hashtags text,
  scheduled_at timestamp with time zone,
  posted_at timestamp with time zone,
  status text default 'pending' check (status in ('pending', 'posted', 'failed', 'scheduled')),
  error_message text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Indexes for better performance
create index idx_social_media_posts_listing_id on social_media_posts(listing_id);
create index idx_social_media_posts_platform on social_media_posts(platform);
create index idx_social_media_posts_status on social_media_posts(status);
create index idx_social_media_posts_posted_at on social_media_posts(posted_at);

-- RLS
alter table social_media_posts enable row level security;

-- Policies for social media posts
-- Only admins can read/write social media posts
create policy "social_media_posts_read_admin" on social_media_posts 
  for select using (
    exists (
      select 1 from profiles 
      where profiles.id = auth.uid() 
      and (profiles.id::text like '%admin%' or profiles.id = 'admin@autoparts.com'::uuid)
    )
  );

create policy "social_media_posts_write_admin" on social_media_posts 
  for all using (
    exists (
      select 1 from profiles 
      where profiles.id = auth.uid() 
      and (profiles.id::text like '%admin%' or profiles.id = 'admin@autoparts.com'::uuid)
    )
  );

-- Function to update updated_at timestamp
create or replace function update_social_media_posts_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger to automatically update updated_at
create trigger update_social_media_posts_updated_at
  before update on social_media_posts
  for each row
  execute function update_social_media_posts_updated_at();
