-- ============ enums ============
create type public.app_role as enum ('driver','operator','admin','investor','regulator');
create type public.charger_status as enum ('online','offline','faulted');
create type public.connector_status as enum ('available','preparing','charging','finishing','faulted','offline');
create type public.session_status as enum ('active','completed','aborted','pending');
create type public.start_method as enum ('app','rfid','vin','offline');
create type public.pay_method as enum ('momo','airtel','wallet');
create type public.payment_status as enum ('pending','settled','failed');
create type public.tariff_tier as enum ('sharp','peak','standard','valley');
create type public.command_type as enum ('remote_start','remote_stop','reset','unlock','update_firmware','set_max_power','enable','disable','push_local_list','get_local_list','clear_local_list','lock_raise','lock_lower');
create type public.command_status as enum ('queued','sent','acknowledged','failed');
create type public.fault_severity as enum ('info','warning','critical');

-- ============ helpers ============
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- ============ identity ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  lang text not null default 'en',
  operator_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'admin')
$$;

create or replace function public.my_operator_id()
returns uuid language sql stable security definer set search_path = public as $$
  select operator_id from public.profiles where id = auth.uid()
$$;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "own profile write" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own roles read" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'driver') on conflict do nothing;
  insert into public.drivers (user_id, phone) values (new.id, new.raw_user_meta_data->>'phone') on conflict do nothing;
  return new;
end; $$;

-- ============ network ============
create table public.operators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  momo_merchant_id text,
  airtel_merchant_id text,
  revenue_share_pct numeric(5,2) not null default 70,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.operators to anon;
grant select, insert, update, delete on public.operators to authenticated;
grant all on public.operators to service_role;
alter table public.operators enable row level security;
create policy "operators public read" on public.operators for select using (true);
create policy "operators admin write" on public.operators for all to authenticated using (public.is_admin()) with check (public.is_admin());

alter table public.profiles add constraint profiles_operator_fk foreign key (operator_id) references public.operators(id) on delete set null;

create table public.stations (
  id uuid primary key default gen_random_uuid(),
  operator_id uuid not null references public.operators(id) on delete cascade,
  code text unique,
  name text not null,
  area text not null,
  district text,
  gps_lat numeric(9,6),
  gps_lng numeric(9,6),
  kind text not null default '22kW AC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.stations to anon;
grant select, insert, update, delete on public.stations to authenticated;
grant all on public.stations to service_role;
alter table public.stations enable row level security;
create policy "stations public read" on public.stations for select using (true);
create policy "stations operator write" on public.stations for all to authenticated using (public.is_admin() or operator_id = public.my_operator_id()) with check (public.is_admin() or operator_id = public.my_operator_id());

create table public.chargers (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id) on delete cascade,
  serial text not null unique,
  vendor text,
  model text,
  connector_count int not null default 2,
  status public.charger_status not null default 'offline',
  firmware_version text,
  last_heartbeat timestamptz,
  max_output_pct int not null default 100,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.chargers to anon;
grant select, insert, update, delete on public.chargers to authenticated;
grant all on public.chargers to service_role;
alter table public.chargers enable row level security;
create policy "chargers public read" on public.chargers for select using (true);
create policy "chargers operator write" on public.chargers for all to authenticated
  using (public.is_admin() or exists (select 1 from public.stations s where s.id = station_id and s.operator_id = public.my_operator_id()))
  with check (public.is_admin() or exists (select 1 from public.stations s where s.id = station_id and s.operator_id = public.my_operator_id()));

create table public.connectors (
  id uuid primary key default gen_random_uuid(),
  charger_id uuid not null references public.chargers(id) on delete cascade,
  label text not null,
  connector_index int not null default 1,
  type text not null default 'CCS2',
  power_kw numeric(6,2) not null default 22,
  status public.connector_status not null default 'available',
  lock_state text,
  lock_battery_pct int,
  space_occupied boolean,
  updated_at timestamptz not null default now()
);
grant select on public.connectors to anon;
grant select, insert, update, delete on public.connectors to authenticated;
grant all on public.connectors to service_role;
alter table public.connectors enable row level security;
create policy "connectors public read" on public.connectors for select using (true);
create policy "connectors operator write" on public.connectors for all to authenticated
  using (public.is_admin() or exists (select 1 from public.chargers c join public.stations s on s.id=c.station_id where c.id = charger_id and s.operator_id = public.my_operator_id()))
  with check (public.is_admin() or exists (select 1 from public.chargers c join public.stations s on s.id=c.station_id where c.id = charger_id and s.operator_id = public.my_operator_id()));

create or replace function public.charger_is_mine(_charger_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.chargers c join public.stations s on s.id = c.station_id
    where c.id = _charger_id and s.operator_id = public.my_operator_id())
$$;

create table public.faults (
  id uuid primary key default gen_random_uuid(),
  charger_id uuid not null references public.chargers(id) on delete cascade,
  connector_id uuid references public.connectors(id) on delete set null,
  code text not null,
  label text not null,
  severity public.fault_severity not null default 'warning',
  raised_at timestamptz not null default now(),
  cleared_at timestamptz
);
grant select, insert, update on public.faults to authenticated;
grant all on public.faults to service_role;
alter table public.faults enable row level security;
create policy "faults operator read" on public.faults for select to authenticated using (public.charger_is_mine(charger_id));
create policy "faults operator write" on public.faults for all to authenticated using (public.charger_is_mine(charger_id)) with check (public.charger_is_mine(charger_id));

-- ============ drivers ============
create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  wallet_balance_rwf numeric(12,2) not null default 0,
  default_pay_method public.pay_method not null default 'momo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create or replace function public.my_driver_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.drivers where user_id = auth.uid()
$$;
grant select, insert, update on public.drivers to authenticated;
grant all on public.drivers to service_role;
alter table public.drivers enable row level security;
create policy "drivers own" on public.drivers for all to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());

create table public.rfid_cards (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  physical_uid text not null unique,
  logical_number text not null,
  offline_enabled boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.rfid_cards to authenticated;
grant all on public.rfid_cards to service_role;
alter table public.rfid_cards enable row level security;
create policy "cards own" on public.rfid_cards for all to authenticated using (driver_id = public.my_driver_id() or public.is_admin()) with check (driver_id = public.my_driver_id() or public.is_admin());

-- ============ tariffs ============
create table public.tariffs (
  id uuid primary key default gen_random_uuid(),
  operator_id uuid not null references public.operators(id) on delete cascade,
  name text not null,
  currency text not null default 'RWF',
  loss_ratio_pct numeric(5,2) not null default 0,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
grant select on public.tariffs to anon;
grant select, insert, update, delete on public.tariffs to authenticated;
grant all on public.tariffs to service_role;
alter table public.tariffs enable row level security;
create policy "tariffs public read" on public.tariffs for select using (true);
create policy "tariffs operator write" on public.tariffs for all to authenticated using (public.is_admin() or operator_id = public.my_operator_id()) with check (public.is_admin() or operator_id = public.my_operator_id());

create table public.tariff_segments (
  id uuid primary key default gen_random_uuid(),
  tariff_id uuid not null references public.tariffs(id) on delete cascade,
  half_hour_index int not null check (half_hour_index between 0 and 47),
  tier public.tariff_tier not null default 'standard',
  unique (tariff_id, half_hour_index)
);
grant select on public.tariff_segments to anon;
grant select, insert, update, delete on public.tariff_segments to authenticated;
grant all on public.tariff_segments to service_role;
alter table public.tariff_segments enable row level security;
create policy "segments public read" on public.tariff_segments for select using (true);
create policy "segments operator write" on public.tariff_segments for all to authenticated
  using (public.is_admin() or exists (select 1 from public.tariffs t where t.id=tariff_id and t.operator_id=public.my_operator_id()))
  with check (public.is_admin() or exists (select 1 from public.tariffs t where t.id=tariff_id and t.operator_id=public.my_operator_id()));

create table public.tariff_rates (
  id uuid primary key default gen_random_uuid(),
  tariff_id uuid not null references public.tariffs(id) on delete cascade,
  tier public.tariff_tier not null,
  energy_rwf_per_kwh numeric(10,2) not null default 0,
  service_rwf_per_kwh numeric(10,2) not null default 0,
  unique (tariff_id, tier)
);
grant select on public.tariff_rates to anon;
grant select, insert, update, delete on public.tariff_rates to authenticated;
grant all on public.tariff_rates to service_role;
alter table public.tariff_rates enable row level security;
create policy "rates public read" on public.tariff_rates for select using (true);
create policy "rates operator write" on public.tariff_rates for all to authenticated
  using (public.is_admin() or exists (select 1 from public.tariffs t where t.id=tariff_id and t.operator_id=public.my_operator_id()))
  with check (public.is_admin() or exists (select 1 from public.tariffs t where t.id=tariff_id and t.operator_id=public.my_operator_id()));

alter table public.stations add column tariff_id uuid references public.tariffs(id) on delete set null;

-- ============ sessions ============
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  serial_no text not null unique,
  connector_id uuid not null references public.connectors(id) on delete cascade,
  charger_id uuid not null references public.chargers(id) on delete cascade,
  station_id uuid not null references public.stations(id) on delete cascade,
  driver_id uuid references public.drivers(id) on delete set null,
  tariff_id uuid references public.tariffs(id) on delete set null,
  start_method public.start_method not null default 'app',
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  status public.session_status not null default 'active',
  kwh numeric(10,3) not null default 0,
  cost_rwf numeric(12,2) not null default 0,
  soc_start int,
  soc_end int,
  stop_reason_code text,
  vin text,
  offline boolean not null default false,
  parallel_group_id uuid,
  created_at timestamptz not null default now()
);
create index on public.sessions (status);
create index on public.sessions (station_id);
grant select, insert, update on public.sessions to authenticated;
grant all on public.sessions to service_role;
alter table public.sessions enable row level security;

create or replace function public.station_is_mine(_station_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.stations s where s.id=_station_id and s.operator_id = public.my_operator_id())
$$;

create policy "sessions visible" on public.sessions for select to authenticated
  using (driver_id = public.my_driver_id() or public.station_is_mine(station_id));
create policy "sessions insert" on public.sessions for insert to authenticated
  with check (driver_id = public.my_driver_id() or public.station_is_mine(station_id));
create policy "sessions update" on public.sessions for update to authenticated
  using (driver_id = public.my_driver_id() or public.station_is_mine(station_id));

create or replace function public.session_is_visible(_session_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sessions s where s.id=_session_id
    and (s.driver_id = public.my_driver_id() or public.station_is_mine(s.station_id)))
$$;

create table public.meter_values (
  id bigserial primary key,
  session_id uuid not null references public.sessions(id) on delete cascade,
  ts timestamptz not null default now(),
  voltage numeric(8,2),
  current numeric(8,2),
  power_kw numeric(8,2),
  kwh numeric(10,3),
  soc int,
  temp_c numeric(5,2),
  connector_id uuid references public.connectors(id) on delete set null
);
create index on public.meter_values (session_id, ts desc);
grant select, insert on public.meter_values to authenticated;
grant all on public.meter_values to service_role;
alter table public.meter_values enable row level security;
create policy "meter visible" on public.meter_values for select to authenticated using (public.session_is_visible(session_id));

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.sessions(id) on delete cascade,
  tier_breakdown jsonb not null default '[]'::jsonb,
  meter_start numeric(12,3) not null default 0,
  meter_stop numeric(12,3) not null default 0,
  total_kwh numeric(10,3) not null default 0,
  energy_rwf numeric(12,2) not null default 0,
  service_rwf numeric(12,2) not null default 0,
  total_rwf numeric(12,2) not null default 0,
  operator_share_rwf numeric(12,2) not null default 0,
  settled boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.transactions to authenticated;
grant all on public.transactions to service_role;
alter table public.transactions enable row level security;
create policy "tx visible" on public.transactions for select to authenticated using (public.session_is_visible(session_id));

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid references public.drivers(id) on delete set null,
  session_id uuid references public.sessions(id) on delete set null,
  method public.pay_method not null,
  amount_rwf numeric(12,2) not null,
  currency text not null default 'RWF',
  status public.payment_status not null default 'pending',
  provider_ref text,
  kind text not null default 'session',
  operator_id uuid references public.operators(id) on delete set null,
  operator_share_rwf numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  settled_at timestamptz
);
grant select, insert, update on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "payments visible" on public.payments for select to authenticated
  using (driver_id = public.my_driver_id() or public.is_admin() or operator_id = public.my_operator_id());
create policy "payments own insert" on public.payments for insert to authenticated
  with check (driver_id = public.my_driver_id() or public.is_admin());

-- ============ OCPP gateway seam ============
create table public.charger_events (
  id bigserial primary key,
  charger_id uuid references public.chargers(id) on delete cascade,
  charger_serial text,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);
create index on public.charger_events (charger_id, received_at desc);
grant select on public.charger_events to authenticated;
grant all on public.charger_events to service_role;
alter table public.charger_events enable row level security;
create policy "events operator read" on public.charger_events for select to authenticated using (charger_id is null and public.is_admin() or public.charger_is_mine(charger_id));

create table public.charger_commands (
  id uuid primary key default gen_random_uuid(),
  charger_id uuid not null references public.chargers(id) on delete cascade,
  connector_id uuid references public.connectors(id) on delete set null,
  type public.command_type not null,
  payload jsonb not null default '{}'::jsonb,
  status public.command_status not null default 'queued',
  error text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  acknowledged_at timestamptz
);
create index on public.charger_commands (charger_id, created_at desc);
grant select, insert, update on public.charger_commands to authenticated;
grant all on public.charger_commands to service_role;
alter table public.charger_commands enable row level security;
create policy "commands operator read" on public.charger_commands for select to authenticated using (public.charger_is_mine(charger_id));
create policy "commands operator write" on public.charger_commands for all to authenticated using (public.charger_is_mine(charger_id)) with check (public.charger_is_mine(charger_id));

-- ============ updated_at triggers ============
create trigger t1 before update on public.profiles for each row execute function public.update_updated_at_column();
create trigger t2 before update on public.operators for each row execute function public.update_updated_at_column();
create trigger t3 before update on public.stations for each row execute function public.update_updated_at_column();
create trigger t4 before update on public.chargers for each row execute function public.update_updated_at_column();
create trigger t5 before update on public.connectors for each row execute function public.update_updated_at_column();
create trigger t6 before update on public.drivers for each row execute function public.update_updated_at_column();

-- ============ realtime ============
alter table public.sessions replica identity full;
alter table public.meter_values replica identity full;
alter table public.connectors replica identity full;
alter table public.chargers replica identity full;
alter table public.faults replica identity full;
alter table public.charger_commands replica identity full;
alter publication supabase_realtime add table public.sessions;
alter publication supabase_realtime add table public.meter_values;
alter publication supabase_realtime add table public.connectors;
alter publication supabase_realtime add table public.chargers;
alter publication supabase_realtime add table public.faults;
alter publication supabase_realtime add table public.charger_commands;

-- ============ seed ============
insert into public.operators (id, name, momo_merchant_id, airtel_merchant_id, revenue_share_pct) values
 ('11111111-1111-1111-1111-111111111111','UZA Mobility Ltd','MOMO-UZA-0001','AIRTEL-UZA-0001',70),
 ('22222222-2222-2222-2222-222222222222','Kigali Green Charge','MOMO-KGC-0042','AIRTEL-KGC-0042',65);

insert into public.tariffs (id, operator_id, name, loss_ratio_pct, is_default) values
 ('aaaaaaa1-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','UZA standard day/night',2.0,true),
 ('aaaaaaa1-0000-0000-0000-000000000002','22222222-2222-2222-2222-222222222222','KGC flat',0,true);

insert into public.tariff_rates (tariff_id, tier, energy_rwf_per_kwh, service_rwf_per_kwh) values
 ('aaaaaaa1-0000-0000-0000-000000000001','sharp',290,60),
 ('aaaaaaa1-0000-0000-0000-000000000001','peak',250,55),
 ('aaaaaaa1-0000-0000-0000-000000000001','standard',210,45),
 ('aaaaaaa1-0000-0000-0000-000000000001','valley',150,35),
 ('aaaaaaa1-0000-0000-0000-000000000002','sharp',300,50),
 ('aaaaaaa1-0000-0000-0000-000000000002','peak',300,50),
 ('aaaaaaa1-0000-0000-0000-000000000002','standard',300,50),
 ('aaaaaaa1-0000-0000-0000-000000000002','valley',300,50);

insert into public.tariff_segments (tariff_id, half_hour_index, tier)
select 'aaaaaaa1-0000-0000-0000-000000000001', i,
  case when i between 0 and 11 then 'valley'::public.tariff_tier
       when i between 12 and 15 then 'standard'::public.tariff_tier
       when i between 16 and 19 then 'peak'::public.tariff_tier
       when i between 20 and 33 then 'standard'::public.tariff_tier
       when i between 34 and 41 then 'sharp'::public.tariff_tier
       else 'peak'::public.tariff_tier end
from generate_series(0,47) i;
insert into public.tariff_segments (tariff_id, half_hour_index, tier)
select 'aaaaaaa1-0000-0000-0000-000000000002', i, 'standard'::public.tariff_tier from generate_series(0,47) i;

insert into public.stations (id, operator_id, code, name, area, district, gps_lat, gps_lng, kind, tariff_id) values
 ('bbbbbbb1-0000-0000-0000-000000000001','11111111-1111-1111-1111-111111111111','UZA-CS-GAS-014-C','Kimironko','Kimironko','Gasabo',-1.943900,30.110300,'120kW DC','aaaaaaa1-0000-0000-0000-000000000001'),
 ('bbbbbbb1-0000-0000-0000-000000000002','11111111-1111-1111-1111-111111111111','UZA-CS-GAS-021-C','Kacyiru','Kacyiru','Gasabo',-1.944100,30.090800,'180kW DC','aaaaaaa1-0000-0000-0000-000000000001'),
 ('bbbbbbb1-0000-0000-0000-000000000003','11111111-1111-1111-1111-111111111111','UZA-CS-KIC-011-C','Remera','Remera','Kicukiro',-1.956900,30.104400,'22kW AC','aaaaaaa1-0000-0000-0000-000000000001'),
 ('bbbbbbb1-0000-0000-0000-000000000004','11111111-1111-1111-1111-111111111111','UZA-CS-NYA-009-M','Nyamirambo','Nyamirambo','Nyarugenge',-1.975400,30.044600,'22kW AC','aaaaaaa1-0000-0000-0000-000000000001'),
 ('bbbbbbb1-0000-0000-0000-000000000005','22222222-2222-2222-2222-222222222222','KGC-CS-KIC-002-D','Kicukiro centre','Kicukiro','Kicukiro',-1.987800,30.111900,'120kW DC','aaaaaaa1-0000-0000-0000-000000000002'),
 ('bbbbbbb1-0000-0000-0000-000000000006','22222222-2222-2222-2222-222222222222','KGC-CS-GAS-031-C','Nyabugogo hub','Nyabugogo','Nyarugenge',-1.938000,30.045000,'180kW DC','aaaaaaa1-0000-0000-0000-000000000002');

insert into public.chargers (id, station_id, serial, vendor, model, connector_count, status, firmware_version, last_heartbeat, max_output_pct) values
 ('ccccccc1-0000-0000-0000-000000000001','bbbbbbb1-0000-0000-0000-000000000001','UZA0101','Sinexcel','EV-120D',2,'online','1.4.2',now(),100),
 ('ccccccc1-0000-0000-0000-000000000002','bbbbbbb1-0000-0000-0000-000000000002','UZA0201','Star Charge','Nova-180',2,'faulted','1.3.9',now() - interval '4 minutes',80),
 ('ccccccc1-0000-0000-0000-000000000003','bbbbbbb1-0000-0000-0000-000000000003','UZA0301','ABB','Terra-AC',2,'online','2.1.0',now(),100),
 ('ccccccc1-0000-0000-0000-000000000004','bbbbbbb1-0000-0000-0000-000000000004','UZA0401','Kstar','Swap-8',2,'online','1.0.7',now(),100),
 ('ccccccc1-0000-0000-0000-000000000005','bbbbbbb1-0000-0000-0000-000000000005','KGC0501','Sinexcel','EV-120D',2,'online','1.4.2',now(),100),
 ('ccccccc1-0000-0000-0000-000000000006','bbbbbbb1-0000-0000-0000-000000000006','KGC0601','Star Charge','Nova-180',2,'offline','1.3.9',now() - interval '2 hours',100);

insert into public.connectors (id, charger_id, label, connector_index, type, power_kw, status) values
 ('ddddddd1-0000-0000-0000-000000000001','ccccccc1-0000-0000-0000-000000000001','Gun A',1,'CCS2',120,'charging'),
 ('ddddddd1-0000-0000-0000-000000000002','ccccccc1-0000-0000-0000-000000000001','Gun B',2,'CCS2',120,'available'),
 ('ddddddd1-0000-0000-0000-000000000003','ccccccc1-0000-0000-0000-000000000002','Gun A',1,'CCS2',180,'faulted'),
 ('ddddddd1-0000-0000-0000-000000000004','ccccccc1-0000-0000-0000-000000000002','Gun B',2,'CCS2',180,'offline'),
 ('ddddddd1-0000-0000-0000-000000000005','ccccccc1-0000-0000-0000-000000000003','Socket 1',1,'Type2',22,'available'),
 ('ddddddd1-0000-0000-0000-000000000006','ccccccc1-0000-0000-0000-000000000003','Socket 2',2,'Type2',22,'charging'),
 ('ddddddd1-0000-0000-0000-000000000007','ccccccc1-0000-0000-0000-000000000004','Bay 1',1,'Type2',7,'available'),
 ('ddddddd1-0000-0000-0000-000000000008','ccccccc1-0000-0000-0000-000000000004','Bay 2',2,'Type2',7,'available'),
 ('ddddddd1-0000-0000-0000-000000000009','ccccccc1-0000-0000-0000-000000000005','Gun A',1,'CCS2',120,'available'),
 ('ddddddd1-0000-0000-0000-000000000010','ccccccc1-0000-0000-0000-000000000005','Gun B',2,'CCS2',120,'available'),
 ('ddddddd1-0000-0000-0000-000000000011','ccccccc1-0000-0000-0000-000000000006','Gun A',1,'CCS2',180,'offline'),
 ('ddddddd1-0000-0000-0000-000000000012','ccccccc1-0000-0000-0000-000000000006','Gun B',2,'CCS2',180,'offline');

insert into public.drivers (id, display_name, phone, wallet_balance_rwf, default_pay_method) values
 ('eeeeeee1-0000-0000-0000-000000000001','Demo driver — Uwase',  '+250788100001', 12500, 'momo'),
 ('eeeeeee1-0000-0000-0000-000000000002','Demo driver — Habimana','+250788100002', 3000, 'airtel'),
 ('eeeeeee1-0000-0000-0000-000000000003','Demo fleet — Volkswagen Move','+250788100003', 250000, 'wallet');

insert into public.rfid_cards (driver_id, physical_uid, logical_number, offline_enabled) values
 ('eeeeeee1-0000-0000-0000-000000000001','04A2B7C1','UZA-CARD-0001',true),
 ('eeeeeee1-0000-0000-0000-000000000003','04FF2210','UZA-CARD-0003',true);

insert into public.sessions (id, serial_no, connector_id, charger_id, station_id, driver_id, tariff_id, start_method, started_at, status, kwh, cost_rwf, soc_start, vin) values
 ('fffffff1-0000-0000-0000-000000000001','UZA01011'||to_char(now(),'YYMMDDHH24MISS')||'01','ddddddd1-0000-0000-0000-000000000001','ccccccc1-0000-0000-0000-000000000001','bbbbbbb1-0000-0000-0000-000000000001','eeeeeee1-0000-0000-0000-000000000001','aaaaaaa1-0000-0000-0000-000000000001','app',now() - interval '18 minutes','active',14.320,3652,22,'LSVAU2180N2154321'),
 ('fffffff1-0000-0000-0000-000000000002','UZA03012'||to_char(now(),'YYMMDDHH24MISS')||'02','ddddddd1-0000-0000-0000-000000000006','ccccccc1-0000-0000-0000-000000000003','bbbbbbb1-0000-0000-0000-000000000003','eeeeeee1-0000-0000-0000-000000000003','aaaaaaa1-0000-0000-0000-000000000001','rfid',now() - interval '52 minutes','active',9.870,2517,41,'WVWZZZAUZMW123456');

insert into public.meter_values (session_id, ts, voltage, current, power_kw, kwh, soc, temp_c) values
 ('fffffff1-0000-0000-0000-000000000001', now() - interval '2 minutes', 398.4, 210.0, 83.6, 12.900, 58, 31.4),
 ('fffffff1-0000-0000-0000-000000000001', now() - interval '1 minutes', 399.1, 205.2, 81.9, 13.610, 60, 31.8),
 ('fffffff1-0000-0000-0000-000000000001', now(),                        399.6, 198.7, 79.4, 14.320, 62, 32.1),
 ('fffffff1-0000-0000-0000-000000000002', now() - interval '2 minutes', 231.0,  31.8,  7.3,  9.630, 74, 27.2),
 ('fffffff1-0000-0000-0000-000000000002', now() - interval '1 minutes', 230.6,  31.9,  7.3,  9.750, 75, 27.3),
 ('fffffff1-0000-0000-0000-000000000002', now(),                        230.8,  31.7,  7.3,  9.870, 76, 27.4);

insert into public.faults (charger_id, connector_id, code, label, severity, raised_at) values
 ('ccccccc1-0000-0000-0000-000000000002','ddddddd1-0000-0000-0000-000000000003','E-1021','Rectifier module not detected','critical', now() - interval '3 hours'),
 ('ccccccc1-0000-0000-0000-000000000006',null,'E-2004','Meter communication lost','warning', now() - interval '2 hours');

insert into public.charger_events (charger_id, charger_serial, type, payload, received_at) values
 ('ccccccc1-0000-0000-0000-000000000001','UZA0101','BootNotification','{"vendor":"Sinexcel","model":"EV-120D","firmware":"1.4.2"}', now() - interval '6 hours'),
 ('ccccccc1-0000-0000-0000-000000000001','UZA0101','StatusNotification','{"connector":1,"status":"Charging"}', now() - interval '18 minutes'),
 ('ccccccc1-0000-0000-0000-000000000002','UZA0201','StatusNotification','{"connector":1,"status":"Faulted","errorCode":"E-1021"}', now() - interval '3 hours');

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();