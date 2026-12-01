-- Yellow Duck TCG — aba Gastos/Investimento (o que você gasta e investe com o lucro da loja)
-- Rode UMA vez no SQL Editor do Supabase (Project > SQL Editor > New query).
--
-- Cria a tabela "personal_entries": uma linha por gasto ou investimento seu. É separada do estoque e
-- das vendas: nada aqui mexe em produto, em venda ou na Vitrine.
-- Pode rodar de novo quando houver novidade: o arquivo não duplica nem apaga nada.

create table if not exists public.personal_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('expense', 'investment')),  -- gasto ou investimento
  entry_date date not null default current_date,                 -- "Quando foi?"
  description text not null,                                     -- o que foi
  amount numeric(12, 2) not null check (amount > 0),             -- quanto
  category text,                                                 -- ex.: Alimentação, Renda fixa
  destination text,                                              -- investimento: onde investiu
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists personal_entries_date_idx on public.personal_entries (entry_date desc);

alter table public.personal_entries enable row level security;

-- Mesmo acesso do resto do sistema hoje (login desativado). Quando o login voltar,
-- supabase/trancar_acesso.sql troca isto para "authenticated". Se o banco JÁ estiver trancado
-- quando você rodar este arquivo, rode o trancar_acesso.sql de novo logo depois.
drop policy if exists "public full access" on public.personal_entries;
create policy "public full access" on public.personal_entries
  for all
  to public
  using (true)
  with check (true);

-- faz o Supabase enxergar a tabela nova na hora
notify pgrst, 'reload schema';
