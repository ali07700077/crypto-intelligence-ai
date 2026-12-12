create table if not exists public.pool_observations (
  id uuid primary key default gen_random_uuid(),
  network_id text not null references public.networks(id) on update cascade on delete restrict,
  pool_address text not null,
  source text not null,
  price_usd numeric,
  liquidity_usd numeric,
  volume_24h_usd numeric,
  price_change_24h_pct numeric,
  observed_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint pool_observations_source_nonempty check (length(trim(source)) > 0),
  constraint pool_observations_values_nonnegative check (
    (price_usd is null or price_usd >= 0) and
    (liquidity_usd is null or liquidity_usd >= 0) and
    (volume_24h_usd is null or volume_24h_usd >= 0)
  ),
  constraint pool_observations_idempotency_key unique
    (network_id, pool_address, source, observed_at)
);

create index if not exists idx_pool_observations_pool_time
  on public.pool_observations (network_id, pool_address, observed_at desc);

create index if not exists idx_pool_observations_time
  on public.pool_observations (observed_at desc);

alter table public.pool_observations enable row level security;
revoke all privileges on table public.pool_observations from anon, authenticated;
grant select, insert, update on table public.pool_observations to service_role;
