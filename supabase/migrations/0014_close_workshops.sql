-- Run this in Supabase SQL Editor after 0013_require_ghana_card.sql.
-- Lets the admin close a workshop that has already happened instead of deleting it.
-- A closed workshop stays on the website as a past workshop showing how many
-- participants attended, and nobody can register for it any more.
-- Safe to re-run.

alter table public.workshops
  add column if not exists is_closed boolean not null default false,
  add column if not exists attendees_count integer not null default 0;

alter table public.workshops
  drop constraint if exists workshops_attendees_count_check;
alter table public.workshops
  add constraint workshops_attendees_count_check check (attendees_count >= 0);

-- Same as 0012, plus: closed workshops refuse new registrations
create or replace function public.register_for_workshop(
  p_workshop_id uuid,
  p_name text,
  p_email text,
  p_phone text,
  p_organization text,
  p_quantity integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_workshop public.workshops%rowtype;
  v_links public.workshop_meeting_links%rowtype;
  v_registration_id uuid;
begin
  select * into v_workshop from public.workshops where id = p_workshop_id;
  if not found then
    raise exception 'Workshop not found';
  end if;

  if v_workshop.is_closed then
    raise exception 'This workshop is closed and no longer taking registrations';
  end if;

  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = '' then
    raise exception 'Name and phone number are required';
  end if;

  insert into public.inquiries (kind, name, email, phone, organization, subject, preferred_date, reference_id, quantity)
  values (
    'workshop',
    left(trim(p_name), 200),
    left(trim(coalesce(p_email, '')), 200),
    left(trim(p_phone), 50),
    left(trim(coalesce(p_organization, '')), 200),
    v_workshop.title,
    trim(concat_ws(' · ', nullif(v_workshop.date, ''), nullif(v_workshop.time, ''))),
    v_workshop.id::text,
    greatest(1, least(coalesce(p_quantity, 1), 100))
  )
  returning id into v_registration_id;

  select * into v_links from public.workshop_meeting_links where workshop_id = p_workshop_id;

  return jsonb_build_object(
    'registration_id', v_registration_id,
    'meeting_link', coalesce(v_links.meeting_link, ''),
    'whatsapp_group_link', coalesce(v_links.whatsapp_group_link, '')
  );
end;
$$;

grant execute on function public.register_for_workshop(uuid, text, text, text, text, integer) to anon, authenticated;
