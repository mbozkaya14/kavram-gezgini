-- Kavram Gezgini: sınıf modu
-- Kural özeti:
--   * Öğretmen, giriş yapmış (authenticated) herhangi bir kullanıcıdır; yalnızca kendi sınıflarını,
--     turlarını ve sonuçlarını görür ve yönetir.
--   * Öğrencilerin hesabı yoktur. Sınıf bilgisini okuma ve sonuç yazma yalnızca kavram-gezgini
--     Edge Function'ı üzerinden (service_role) yapılır; anon rolünün bu tablolarda hiçbir yetkisi yok.
--   * Listening Lab'in classes/profiles tablolarından tamamen ayrıdır.

-- Sınıf kodu: karışmayan 31 karakterden 6 tane (0/O, 1/I/L yok)
create function public.kg_class_code()
returns text
language sql
volatile
set search_path = ''
as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '')
  from generate_series(1, 6)
$$;

create table public.kg_classes (
  id           uuid        primary key default gen_random_uuid(),
  teacher_id   uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  name         text        not null check (char_length(btrim(name)) between 2 and 60),
  code         text        not null unique default public.kg_class_code() check (code ~ '^[A-HJKMNP-Z2-9]{6}$'),
  branch       text        not null check (branch in ('ingilizce', 'edebiyat')),
  lang         text        generated always as (case branch when 'ingilizce' then 'en' else 'tr' end) stored,
  click_limit  smallint    not null default 6 check (click_limit between 3 and 10),
  created_at   timestamptz not null default now()
);
comment on table public.kg_classes is 'Kavram Gezgini sınıf modu: öğretmenin açtığı sınıflar. Branş, kavram havuzunu ve Wikipedia dilini belirler.';
create index kg_classes_teacher on public.kg_classes (teacher_id, created_at desc);

create table public.kg_class_rounds (
  id            bigint      generated always as identity primary key,
  class_id      uuid        not null references public.kg_classes (id) on delete cascade,
  start_title   text        not null check (char_length(start_title) between 1 and 255),
  target_title  text        not null check (char_length(target_title) between 1 and 255),
  created_at    timestamptz not null default now(),
  check (start_title <> target_title)
);
comment on table public.kg_class_rounds is 'Sınıf turları. Bir sınıfın en son turu, öğrencilerin oynadığı turdur.';
create index kg_class_rounds_class_recent on public.kg_class_rounds (class_id, created_at desc);

create table public.kg_class_scores (
  id          bigint      generated always as identity primary key,
  round_id    bigint      not null references public.kg_class_rounds (id) on delete cascade,
  nickname    text        not null check (nickname ~ '^[A-Za-z0-9çğıöşüÇĞİÖŞÜ _.-]{2,24}$'),
  path        text[]      not null check (cardinality(path) between 1 and 11),
  won         boolean     not null,
  used_hint   boolean     not null default false,
  clicks      smallint    generated always as ((cardinality(path) - 1)::smallint) stored,
  created_at  timestamptz not null default now(),
  unique (round_id, nickname)
);
comment on table public.kg_class_scores is 'Öğrenci sonuçları. Yalnızca Edge Function yazar (rota Wikipedia''da doğrulandıktan sonra).';

-- Yetkiler
revoke all on public.kg_classes, public.kg_class_rounds, public.kg_class_scores from anon, authenticated;
grant select, insert, delete on public.kg_classes to authenticated;
grant update (name, click_limit) on public.kg_classes to authenticated;
grant select, insert, delete on public.kg_class_rounds to authenticated;
grant select, delete on public.kg_class_scores to authenticated;
grant all on public.kg_classes, public.kg_class_rounds, public.kg_class_scores to service_role;

alter table public.kg_classes enable row level security;
alter table public.kg_class_rounds enable row level security;
alter table public.kg_class_scores enable row level security;

create policy "Öğretmen kendi sınıflarını görür" on public.kg_classes
  for select to authenticated using ((select auth.uid()) = teacher_id);
create policy "Öğretmen kendi adına sınıf açar" on public.kg_classes
  for insert to authenticated with check ((select auth.uid()) = teacher_id);
create policy "Öğretmen kendi sınıfını düzenler" on public.kg_classes
  for update to authenticated using ((select auth.uid()) = teacher_id) with check ((select auth.uid()) = teacher_id);
create policy "Öğretmen kendi sınıfını siler" on public.kg_classes
  for delete to authenticated using ((select auth.uid()) = teacher_id);

create policy "Öğretmen kendi sınıfının turlarını görür" on public.kg_class_rounds
  for select to authenticated
  using (exists (select 1 from public.kg_classes c where c.id = class_id and c.teacher_id = (select auth.uid())));
create policy "Öğretmen kendi sınıfına tur ekler" on public.kg_class_rounds
  for insert to authenticated
  with check (exists (select 1 from public.kg_classes c where c.id = class_id and c.teacher_id = (select auth.uid())));
create policy "Öğretmen kendi sınıfının turunu siler" on public.kg_class_rounds
  for delete to authenticated
  using (exists (select 1 from public.kg_classes c where c.id = class_id and c.teacher_id = (select auth.uid())));

create policy "Öğretmen kendi sınıfının sonuçlarını görür" on public.kg_class_scores
  for select to authenticated
  using (exists (select 1 from public.kg_class_rounds r join public.kg_classes c on c.id = r.class_id
                 where r.id = round_id and c.teacher_id = (select auth.uid())));
create policy "Öğretmen kendi sınıfının sonucunu siler" on public.kg_class_scores
  for delete to authenticated
  using (exists (select 1 from public.kg_class_rounds r join public.kg_classes c on c.id = r.class_id
                 where r.id = round_id and c.teacher_id = (select auth.uid())));

-- RLS politikalarındaki alt sorgular için
create index kg_class_scores_round on public.kg_class_scores (round_id);

-- Sınırlar: öğretmen başına 50 sınıf, sınıf başına 1000 tur
create function public.kg_classes_cap()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.kg_classes where teacher_id = new.teacher_id) >= 50 then
    raise exception 'kg_classes_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create function public.kg_class_rounds_cap()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.kg_class_rounds where class_id = new.class_id) >= 1000 then
    raise exception 'kg_class_rounds_limit' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.kg_classes_cap(), public.kg_class_rounds_cap() from public, anon, authenticated;
create trigger kg_classes_cap before insert on public.kg_classes for each row execute function public.kg_classes_cap();
create trigger kg_class_rounds_cap before insert on public.kg_class_rounds for each row execute function public.kg_class_rounds_cap();
