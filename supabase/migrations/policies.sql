-- DEMO POLICIES (Permisivas) - Ajustar para producción con Auth

-- USUARIOS
create policy usuarios_select_all on usuarios
  for select
  using (true);

create policy usuarios_insert_all on usuarios
  for insert
  with check (true);

create policy usuarios_update_all on usuarios
  for update
  using (true)
  with check (true);

-- ACTIVIDADES
create policy actividades_select_all on actividades
  for select
  using (true);

create policy actividades_insert_all on actividades
  for insert
  with check (true);

