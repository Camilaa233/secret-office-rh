-- The Secret Office: amigo secreto do RH. Todas as tabelas começam com so_ para não misturar com outros sistemas.
-- Ninguém lê estas tabelas pela chave pública: o acesso é só pelo servidor do site.

create table if not exists so_evento (
  id int primary key default 1 check (id = 1),
  nome text not null default 'The Secret Office — RH Christmas Experience 2026',
  data_revelacao timestamptz,
  prazo_preenchimento timestamptz,
  valor_min int not null default 100,
  valor_max int not null default 200,
  sorteado_em timestamptz,
  check (valor_min > 0 and valor_max >= valor_min)
);
insert into so_evento (id) values (1) on conflict do nothing;

create table if not exists so_participante (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  usuario text not null unique,
  convite_hash text unique,
  senha_hash text,
  admin boolean not null default false,
  participa boolean not null default true,
  avatar jsonb,
  curiosidades jsonb,
  curiosidades_jogo boolean not null default false,
  nao_quero text not null default '',
  cores text not null default '',
  tamanhos text not null default '',
  integrado_em timestamptz,
  primeiro_acesso_em timestamptz,
  ultimo_acesso_em timestamptz,
  falhas_login int not null default 0,
  bloqueado_ate timestamptz,
  criado_em timestamptz not null default now()
);

create table if not exists so_sessao (
  token_hash text primary key,
  participante_id uuid not null references so_participante(id) on delete cascade,
  expira_em timestamptz not null
);

create table if not exists so_presente (
  id uuid primary key default gen_random_uuid(),
  participante_id uuid not null references so_participante(id) on delete cascade,
  nome text not null,
  categoria text not null default 'Outros',
  valor int not null,
  descricao text not null default '',
  cor text not null default '',
  tamanho text not null default '',
  link text not null default '',
  ordem int not null default 0,
  adoraria boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists so_presente_dono on so_presente (participante_id);

-- Resultado do sorteio: cada pessoa tira exatamente uma (chave primária) e é tirada exatamente uma vez (unique).
create table if not exists so_par (
  quem uuid primary key references so_participante(id),
  tirou uuid not null unique references so_participante(id),
  visto_em timestamptz,
  notas text not null default '',
  check (quem <> tirou)
);

create table if not exists so_restricao (
  quem uuid not null references so_participante(id) on delete cascade,
  nao_tira uuid not null references so_participante(id) on delete cascade,
  primary key (quem, nao_tira)
);

-- Correio secreto: a conversa pertence ao par (quem tirou -> quem foi tirado). do_secreto = escrita por quem tirou.
create table if not exists so_mensagem (
  id uuid primary key default gen_random_uuid(),
  par_quem uuid not null references so_par(quem) on delete cascade,
  do_secreto boolean not null,
  texto text not null,
  papel text not null default 'creme',
  selo text not null default 'estrela',
  denunciada boolean not null default false,
  oculta boolean not null default false,
  criado_em timestamptz not null default now()
);
create index if not exists so_mensagem_par on so_mensagem (par_quem, criado_em);

do $$ declare t text; begin
  foreach t in array array['so_evento','so_participante','so_sessao','so_presente','so_par','so_restricao','so_mensagem'] loop
    execute format('alter table %I enable row level security', t);
    begin execute format('revoke all on %I from anon, authenticated', t); exception when undefined_object then null; end;
  end loop;
end $$;
