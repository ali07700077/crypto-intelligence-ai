alter table public.pools add column if not exists price_change_24h_pct numeric;

create table if not exists public.contract_security_scans (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.assets(id) on delete cascade,
 network_id text not null references public.networks(id) on update cascade on delete restrict,
 contract_address text not null,
 provider text not null,
 status text not null check(status in ('passed','flagged','failed')),
 risk_score numeric not null check(risk_score between 0 and 100),
 confidence numeric not null check(confidence between 0 and 100),
 liquidity_usd numeric,
 owner_can_mint boolean,
 owner_can_pause boolean,
 owner_can_blacklist boolean,
 buy_tax_pct numeric,
 sell_tax_pct numeric,
 evidence jsonb not null default '{}'::jsonb,
 scanned_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 constraint contract_security_scans_unique unique(asset_id,provider,scanned_at)
);
create index if not exists idx_contract_security_asset_time on public.contract_security_scans(asset_id,scanned_at desc);
alter table public.contract_security_scans enable row level security;
revoke all privileges on table public.contract_security_scans from anon,authenticated;
grant select,insert,update on table public.contract_security_scans to service_role;
create unique index if not exists signals_idempotency_key on public.signals(network_id,asset_address,signal_type,observed_at);
