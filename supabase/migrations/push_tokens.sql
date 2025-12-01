create table if not exists push_tokens (
  id bigint generated always as identity primary key,
  user_email text,
  token text not null,
  created_at timestamp with time zone default now()
);

