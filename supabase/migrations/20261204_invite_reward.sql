create table public.toolnexa_invites (
  friend_id uuid primary key references auth.users on delete cascade,
  inviter_id uuid not null references auth.users on delete cascade,
  check (friend_id <> inviter_id)
);
alter table public.toolnexa_invites enable row level security;
revoke all on public.toolnexa_invites from public, anon, authenticated;

create function public.record_toolnexa_invite() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  code text;
  inviter uuid;
begin
  if tg_op = 'INSERT' then
    code := new.raw_user_meta_data->>'toolnexa_inviter';
    if code is null or code !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      return new;
    end if;
    insert into public.toolnexa_invites(friend_id, inviter_id)
    select new.id, u.id from auth.users u
    where u.id = code::uuid and u.id <> new.id and u.email_confirmed_at is not null;
  end if;
  if new.email_confirmed_at is not null then
    select inviter_id into inviter from public.toolnexa_invites where friend_id = new.id;
    update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb)
      || jsonb_build_object('toolnexa_reward_until', now() + interval '15 days')
    where id = inviter and not (coalesce(raw_app_meta_data,'{}'::jsonb) ? 'toolnexa_reward_until');
  end if;
  return new;
end $$;
revoke all on function public.record_toolnexa_invite() from public, anon, authenticated;
create trigger toolnexa_capture_invite after insert on auth.users
for each row execute function public.record_toolnexa_invite();
create trigger toolnexa_confirm_invite after update of email_confirmed_at on auth.users
for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
execute function public.record_toolnexa_invite();
