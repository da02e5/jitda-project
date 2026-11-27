begin;
create table if not exists public.wardrobes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{"closet":[],"references":[],"lookCategories":[]}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.wardrobes enable row level security;
drop policy if exists own_wardrobe on public.wardrobes;
create policy own_wardrobe on public.wardrobes for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.wardrobes to authenticated;
revoke all on public.wardrobes from anon;

create or replace function public.sync_wardrobe(p_patch jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  doc jsonb;
  field text;
  item jsonb;
  removed jsonb;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if octet_length(p_patch::text) > 2000000 then raise exception 'Data too large'; end if;
  insert into public.wardrobes(user_id) values(uid) on conflict do nothing;
  select data into doc from public.wardrobes where user_id=uid for update;
  foreach field in array array['closet','references'] loop
    if p_patch ? field then
      removed := coalesce(p_patch->field->'remove','[]'::jsonb);
      select coalesce(jsonb_agg(value),'[]'::jsonb) into item
      from jsonb_array_elements(coalesce(doc->field,'[]'::jsonb))
      where not (removed ? (value->>'id'));
      doc := jsonb_set(doc,array[field],item);
      for item in select value from jsonb_array_elements(coalesce(p_patch->field->'upsert','[]'::jsonb)) loop
        if item->>'id' is null then raise exception 'Missing ID'; end if;
        select coalesce(jsonb_agg(value),'[]'::jsonb) into removed
        from jsonb_array_elements(doc->field) where value->>'id' <> item->>'id';
        doc := jsonb_set(doc,array[field],removed || jsonb_build_array(item));
      end loop;
    end if;
  end loop;
  if p_patch ? 'lookCategories' then
    select coalesce(jsonb_agg(distinct value),'[]'::jsonb) into item
    from jsonb_array_elements(coalesce(doc->'lookCategories','[]'::jsonb) || (p_patch->'lookCategories'));
    doc := jsonb_set(doc,'{lookCategories}',item);
  end if;
  foreach field in array array['outing','skippedIntro','demoCloset'] loop
    if p_patch ? field then doc := jsonb_set(doc,array[field],p_patch->field); end if;
  end loop;
  update public.wardrobes set data=doc, updated_at=now() where user_id=uid;
  return doc;
end $$;
revoke all on function public.sync_wardrobe(jsonb) from public, anon;
grant execute on function public.sync_wardrobe(jsonb) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('wardrobe-images','wardrobe-images',false,10485760,array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
drop policy if exists own_wardrobe_images on storage.objects;
create policy own_wardrobe_images on storage.objects for all to authenticated
using (bucket_id='wardrobe-images' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='wardrobe-images' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
