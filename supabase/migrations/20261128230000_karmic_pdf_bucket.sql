-- Private bucket for the karmic tail PDFs (28 November 2026).
-- No public read policy: the only way to the bytes is the karmic-api function, which checks
-- karmic_access(date) (or an owner preview) before it streams the file. Nothing is ever
-- copied into the public repository or a public path.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('karmic-pdfs', 'karmic-pdfs', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = array['application/pdf'];
