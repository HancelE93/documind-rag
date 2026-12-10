-- Enable pgvector extension
create extension if not exists vector;

-- Documents metadata table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  file_name text not null,
  chunk_count int not null default 0,
  created_at timestamptz not null default now()
);

-- Document chunks with 768-dim Gemini text-embedding-004 vectors
create table if not exists document_chunks (
  id bigserial primary key,
  document_id uuid not null references documents(id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding vector(768) not null,
  created_at timestamptz not null default now()
);

create index if not exists document_chunks_embedding_idx
  on document_chunks
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Semantic search RPC function
create or replace function match_document_chunks (
  query_embedding vector(768),
  match_document_id uuid,
  match_count int default 4
)
returns table (
  id bigint,
  chunk_index int,
  content text,
  similarity float
)
language sql stable
as $$
  select
    dc.id,
    dc.chunk_index,
    dc.content,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  where dc.document_id = match_document_id
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;


-- Permissions for service_role (if automatic API grants are disabled)
grant usage on schema public to service_role;
grant all on table public.documents to service_role;
grant all on table public.document_chunks to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.match_document_chunks(vector, uuid, int) to service_role;