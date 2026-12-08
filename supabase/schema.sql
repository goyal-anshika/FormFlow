-- Run this once in Supabase > SQL Editor
create table profiles (id uuid primary key references auth.users on delete cascade, name text, role text not null default 'student');
create table forms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null, org text, category text, link text,
  deadline date, event_date date, status text default 'Not started',
  eligibility text, docs jsonb default '[]', comment text, reminder int default 0,
  created_at timestamptz default now());
create table opportunities (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid not null default auth.uid() references auth.users,
  title text not null, org text, category text, link text,
  deadline date, event_date date, eligibility text, docs jsonb default '[]',
  created_at timestamptz default now());

create function is_admin() returns boolean language sql security definer stable as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create function handle_new_user() returns trigger language plpgsql security definer as
$$ begin insert into profiles(id,name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email)); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

alter table profiles enable row level security;
alter table forms enable row level security;
alter table opportunities enable row level security;
create policy "own profile" on profiles for select using (id = auth.uid());
create policy "own forms" on forms for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "all read board" on opportunities for select using (auth.uid() is not null);
create policy "admin writes board" on opportunities for insert with check (is_admin());
create policy "admin edits board" on opportunities for update using (is_admin());
create policy "admin deletes board" on opportunities for delete using (is_admin());

-- Make someone an admin (placement cell etc.), after they have logged in once:
-- update profiles set role='admin' where id = (select id from auth.users where email='placement@yourcollege.edu');