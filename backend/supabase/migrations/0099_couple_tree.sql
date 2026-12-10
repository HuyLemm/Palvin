-- PALVIN — Our Tree, a new Us-tab section.
-- One shared tree per couple that both partners look after. Each partner can
-- do each kind of care (water / sun / nutrient) once per day; every care row
-- is worth one growth point, and the stage (seed → in bloom) is derived
-- client-side from the point total, so there is no stored "level" to drift.
-- Deliberately quiet like the To Do list: no notification trigger.

create table couple_trees (
  id         uuid primary key default gen_random_uuid(),
  couple_id  uuid not null unique references couples(id) on delete cascade default auth_couple_id(),
  name       text not null default 'Our Tree',
  planted_at timestamptz not null default now()
);

alter table couple_trees enable row level security;

create policy "couple full access" on couple_trees for all
  using (couple_id = auth_couple_id()) with check (couple_id = auth_couple_id());

create table tree_care (
  id         uuid primary key default gen_random_uuid(),
  tree_id    uuid not null references couple_trees(id) on delete cascade,
  couple_id  uuid not null references couples(id) on delete cascade default auth_couple_id(),
  profile_id uuid not null references profiles(id) default auth.uid(),
  action     text not null check (action in ('water', 'sun', 'nutrient')),
  care_date  date not null default current_date, -- UTC, same as the streak
  created_at timestamptz not null default now(),
  -- once per person, per kind of care, per day
  unique (tree_id, profile_id, care_date, action)
);

alter table tree_care enable row level security;

create policy "couple can read care" on tree_care for select
  using (couple_id = auth_couple_id());
-- You can only log care as yourself, so nobody can water on their partner's behalf.
create policy "log own care" on tree_care for insert
  with check (couple_id = auth_couple_id() and profile_id = auth.uid());

-- Lets the partner's planting / watering appear on an already-open screen instantly.
do $$
declare t text;
begin
  foreach t in array array['couple_trees', 'tree_care'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table %I', t);
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
