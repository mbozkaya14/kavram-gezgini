-- Kavram Gezgini: günün meydan okuması ve skor tablosu
-- Kural özeti:
--   * Tarayıcı (anon / authenticated) yalnızca OKUYABİLİR.
--   * Ekleme, güncelleme ve silme yalnızca sunucu tarafında (Edge Function, service_role) yapılır.
--   * Gelecek günlerin çiftleri önceden görünmez.

-- 1) Günün meydan okuması: her gün ve her dil için bir çift
create table public.daily_challenges (
  day           date        not null,
  lang          text        not null check (lang in ('tr', 'en')),
  start_title   text        not null check (char_length(start_title) between 1 and 255),
  target_title  text        not null check (char_length(target_title) between 1 and 255),
  created_at    timestamptz not null default now(),
  primary key (day, lang),
  check (start_title <> target_title)
);

comment on table public.daily_challenges is 'Her gün için TR ve EN birer başlangıç-hedef çifti. Yalnızca sunucu yazar.';

-- 2) Skorlar: yalnızca kazanılan turlar, doğrulandıktan sonra sunucu tarafından eklenir
create table public.scores (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  lang          text        not null check (lang in ('tr', 'en')),
  mode          text        not null check (mode in ('daily', 'random')),
  day           date,
  nickname      text        not null check (nickname ~ '^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$'),
  start_title   text        not null check (char_length(start_title) between 1 and 255),
  target_title  text        not null check (char_length(target_title) between 1 and 255),
  path          text[]      not null,
  clicks        smallint    generated always as ((cardinality(path) - 1)::smallint) stored,
  used_hint     boolean     not null default false,
  -- rota en az 1, en fazla 4 tık olmalı; başlangıçla başlayıp hedefle bitmeli
  check (cardinality(path) between 2 and 5),
  check (path[1] = start_title and path[cardinality(path)] = target_title),
  -- günlük skorların günü olmalı, rastgele turların olmamalı
  check ((mode = 'daily' and day is not null) or (mode = 'random' and day is null)),
  -- günlük skor ilgili günün çiftine ait olmalı
  foreign key (day, lang) references public.daily_challenges (day, lang) on delete cascade
);

comment on table public.scores is 'Kazanılan turlar. clicks sütunu rotadan hesaplanır, istemci gönderemez. Yalnızca sunucu yazar.';

-- Aynı takma ad aynı günün meydan okumasına bir kez skor gönderebilir
create unique index scores_daily_one_per_nick on public.scores (day, lang, lower(nickname)) where mode = 'daily';
-- Skor tablosu sorgusu için: günün en az tıkla kazananları, eşitlikte önce gelen
create index scores_leaderboard on public.scores (lang, mode, day, clicks, created_at);

-- 3) Yetkiler: tarayıcı rolleri yalnızca okur
revoke all on public.daily_challenges, public.scores from anon, authenticated;
grant select on public.daily_challenges, public.scores to anon, authenticated;
grant all on public.daily_challenges, public.scores to service_role;

-- 4) RLS: açık, ve yalnızca okuma kuralları var. Ekleme/güncelleme/silme kuralı yok = kapalı.
alter table public.daily_challenges enable row level security;
alter table public.scores enable row level security;

create policy "Bugüne kadarki günlük çiftler herkese açık"
  on public.daily_challenges for select
  to anon, authenticated
  using (day <= (now() at time zone 'Europe/Istanbul')::date);

create policy "Skorlar herkese açık"
  on public.scores for select
  to anon, authenticated
  using (true);
