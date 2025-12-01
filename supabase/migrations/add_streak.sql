alter table usuarios add column if not exists streak integer default 0;
alter table usuarios add column if not exists last_recycle_at timestamp with time zone;

