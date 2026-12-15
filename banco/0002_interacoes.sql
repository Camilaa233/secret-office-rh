-- Interações entre colegas no escritório (coração, presente virtual, dança, recado...). Só o destinatário lê.
create table if not exists so_interacao (
  id uuid primary key default gen_random_uuid(),
  de uuid not null references so_participante(id) on delete cascade,
  para uuid not null references so_participante(id) on delete cascade,
  tipo text not null,
  item text not null default '',
  texto text not null default '',
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists so_interacao_para on so_interacao (para, criado_em desc);
alter table so_interacao enable row level security;
do $$ begin execute 'revoke all on so_interacao from anon, authenticated'; exception when undefined_object then null; end $$;
