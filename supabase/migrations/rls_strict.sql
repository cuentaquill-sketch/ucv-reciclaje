-- Drop demo policies
drop policy if exists usuarios_select_all on usuarios;
drop policy if exists usuarios_insert_all on usuarios;
drop policy if exists usuarios_update_all on usuarios;
drop policy if exists actividades_select_all on actividades;
drop policy if exists actividades_insert_all on actividades;

-- Schema adjustments
alter table usuarios add column if not exists user_id uuid;
alter table usuarios add column if not exists email text;
alter table actividades add column if not exists user_id uuid;

-- Strict RLS policies per auth.uid()
create policy usuarios_select_self on usuarios
  for select using (user_id = auth.uid());

create policy usuarios_insert_self on usuarios
  for insert with check (user_id = auth.uid());

create policy usuarios_update_self on usuarios
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy actividades_select_self on actividades
  for select using (user_id = auth.uid());

create policy actividades_insert_self on actividades
  for insert with check (user_id = auth.uid());

