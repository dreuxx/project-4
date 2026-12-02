create table public.observations (
  id uuid primary key default gen_random_uuid(),
  pdb_code text not null check (pdb_code ~ '^[1-9][A-Z0-9]{3}$'),
  chain_id text not null check (length(btrim(chain_id)) between 1 and 32),
  rotation integer not null check (rotation between -180 and 180),
  highlighted boolean not null,
  note text not null check (length(btrim(note)) between 1 and 240),
  created_at timestamptz not null default now()
);
create index observations_pdb_created on public.observations(pdb_code, created_at);
alter table public.observations enable row level security;
revoke all on public.observations from public, anon, authenticated;
grant select, insert, update, delete on public.observations to service_role;
