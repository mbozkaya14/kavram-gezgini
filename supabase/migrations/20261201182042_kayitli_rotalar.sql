-- Kavram Gezgini: isteğe bağlı hesaplar için kayıtlı rotalar
-- Kural özeti:
--   * Yalnızca giriş yapmış kullanıcı (authenticated) kendi satırlarını görür, ekler ve siler.
--   * anon rolünün bu tabloda hiçbir yetkisi yok.
--   * user_id sunucuda auth.uid() ile dolar; başkası adına kayıt eklenemez (RLS with check).
--   * Kullanıcı başına en fazla 200 kayıt.

create table public.saved_trails (
  id            bigint      generated always as identity primary key,
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  lang          text        not null check (lang in ('tr', 'en')),
  kind          text        not null check (kind in ('trail', 'hunt')),
  path          text[]      not null check (cardinality(path) between 1 and 60),
  start_title   text        check (start_title is null or char_length(start_title) between 1 and 255),
  target_title  text        check (target_title is null or char_length(target_title) between 1 and 255),
  clicks        smallint    generated always as ((cardinality(path) - 1)::smallint) stored,
  -- rotanın toplam metni sınırlı olsun
  check (char_length(array_to_string(path, '|')) <= 8000),
  -- Rota Avı kaydı başlangıçla başlayıp hedefle bitmeli
  check (kind = 'trail' or (start_title is not null and target_title is not null
         and path[1] = start_title and path[cardinality(path)] = target_title))
);

comment on table public.saved_trails is 'Giriş yapan kullanıcıların kaydettiği keşif rotaları ve Rota Avı yolları. Her kullanıcı yalnızca kendi satırlarını görür.';

create index saved_trails_user_recent on public.saved_trails (user_id, created_at desc);

-- Yetkiler: anon hiçbir şey yapamaz, authenticated okur/ekler/siler (güncelleme yok)
revoke all on public.saved_trails from anon, authenticated;
grant select, insert, delete on public.saved_trails to authenticated;
grant all on public.saved_trails to service_role;

alter table public.saved_trails enable row level security;

create policy "Kullanıcı kendi rotalarını görür"
  on public.saved_trails for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Kullanıcı yalnızca kendi adına kaydeder"
  on public.saved_trails for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Kullanıcı kendi rotasını siler"
  on public.saved_trails for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Kullanıcı başına kayıt sınırı
create function public.saved_trails_cap()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.saved_trails where user_id = new.user_id) >= 200 then
    raise exception 'saved_trails_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

revoke execute on function public.saved_trails_cap() from public, anon, authenticated;

create trigger saved_trails_cap
  before insert on public.saved_trails
  for each row execute function public.saved_trails_cap();
