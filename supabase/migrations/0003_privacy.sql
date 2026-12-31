-- Protect board contents and ensure board references belong to the caller.
-- Existing invalid cross-owner references must be repaired before applying.
do $$ begin
  if exists (select 1 from public.pins p join public.boards b on b.id = p.board_id where p.user_id <> b.user_id)
     or exists (select 1 from public.saves s join public.boards b on b.id = s.board_id where s.user_id <> b.user_id) then
    raise exception 'Repair cross-owner board references before applying this migration';
  end if;
end $$;

-- Deleting a private board must not turn its pins into public unassigned pins.
alter table public.pins drop constraint if exists pins_board_id_fkey;
alter table public.pins add constraint pins_board_id_fkey foreign key (board_id) references public.boards(id) on delete cascade;

drop policy if exists "pins read" on public.pins;
create policy "pins read" on public.pins for select using (
  auth.uid() is not null and (board_id is null or exists (select 1 from public.boards b where b.id = board_id and (b.is_private is false or b.user_id = auth.uid())))
);
drop policy if exists "pins insert" on public.pins;
create policy "pins insert" on public.pins for insert with check (
  auth.uid() = user_id and (board_id is null or exists (select 1 from public.boards b where b.id = board_id and b.user_id = auth.uid()))
);
drop policy if exists "pins update" on public.pins;
create policy "pins update" on public.pins for update using (auth.uid() = user_id) with check (
  auth.uid() = user_id and (board_id is null or exists (select 1 from public.boards b where b.id = board_id and b.user_id = auth.uid()))
);

drop policy if exists "saves read" on public.saves;
create policy "saves read" on public.saves for select using (
  auth.uid() is not null and exists (select 1 from public.boards b where b.id = board_id and (b.is_private is false or b.user_id = auth.uid()))
  and exists (select 1 from public.pins p where p.id = pin_id)
);
drop policy if exists "saves insert" on public.saves;
create policy "saves insert" on public.saves for insert with check (
  auth.uid() = user_id and exists (select 1 from public.boards b where b.id = board_id and b.user_id = auth.uid())
  and exists (select 1 from public.pins p where p.id = pin_id)
);

drop policy if exists "comments read" on public.comments;
create policy "comments read" on public.comments for select using (auth.uid() is not null and exists (select 1 from public.pins p where p.id = pin_id));
drop policy if exists "comments insert" on public.comments;
create policy "comments insert" on public.comments for insert with check (auth.uid() = user_id and exists (select 1 from public.pins p where p.id = pin_id));

-- Public URLs bypass object RLS. Private buckets require authorized signed URLs.
update storage.buckets set public = false where id = 'pins';
drop policy if exists "pin images public read" on storage.objects;
drop policy if exists "pin images owner read" on storage.objects;
create policy "pin images owner read" on storage.objects for select using (
  bucket_id = 'pins' and (storage.foldername(name))[1] = auth.uid()::text
);
