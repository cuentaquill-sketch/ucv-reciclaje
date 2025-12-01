create table if not exists usuarios (
  id bigint primary key,
  puntos_totales integer not null default 0,
  updated_at timestamp with time zone default now()
);

create table if not exists actividades (
  id bigint generated always as identity primary key,
  usuario_id bigint not null references usuarios(id) on delete cascade,
  puntos integer not null,
  detalle text not null,
  tipo text not null,
  qr text,
  created_at timestamp with time zone not null default now()
);

alter table usuarios enable row level security;
alter table actividades enable row level security;

