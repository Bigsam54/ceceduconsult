-- Run this in Supabase SQL Editor after 0012_workshop_whatsapp_groups.sql.
-- The Ghana Card (front and back) is required. Until both sides are on file a
-- teacher cannot save any profile details or finish onboarding, and once they are
-- on file a teacher cannot blank them out again (they can only replace them).
-- Admins are not affected. Safe to re-run.

create or replace function public.require_teacher_ghana_card()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  -- A card that is on file can be replaced, but never removed
  if coalesce(old.ghana_card_front_url, '') <> '' and coalesce(new.ghana_card_front_url, '') = '' then
    new.ghana_card_front_url := old.ghana_card_front_url;
  end if;
  if coalesce(old.ghana_card_back_url, '') <> '' and coalesce(new.ghana_card_back_url, '') = '' then
    new.ghana_card_back_url := old.ghana_card_back_url;
  end if;

  if coalesce(new.ghana_card_front_url, '') = '' or coalesce(new.ghana_card_back_url, '') = '' then
    if new.onboarding_completed and not old.onboarding_completed then
      raise exception 'Please upload the front and back of your Ghana Card before submitting your profile.';
    end if;

    if new.full_name is distinct from old.full_name
      or new.headline is distinct from old.headline
      or new.teaching_level is distinct from old.teaching_level
      or new.location is distinct from old.location
      or new.qualification is distinct from old.qualification
      or new.salary_expectation is distinct from old.salary_expectation
      or new.bio is distinct from old.bio
      or new.skills is distinct from old.skills
      or new.availability is distinct from old.availability
      or new.phone is distinct from old.phone
      or new.experience_years is distinct from old.experience_years
      or new.avatar_url is distinct from old.avatar_url
    then
      raise exception 'Please upload the front and back of your Ghana Card before saving your profile.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_require_teacher_ghana_card on public.teacher_profiles;
create trigger trg_require_teacher_ghana_card
before update on public.teacher_profiles
for each row execute function public.require_teacher_ghana_card();
