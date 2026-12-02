create table if not exists public.voice_ai_monthly (
 user_id uuid not null references auth.users(id) on delete cascade,
 month_start date not null,
 premium boolean not null,
 requests integer not null default 0 check(requests>=0),
 seconds integer not null default 0 check(seconds>=0),
 primary key(user_id,month_start,premium)
);
create table if not exists public.voice_ai_global_daily (
 usage_day date not null,
 premium boolean not null,
 requests integer not null default 0 check(requests>=0),
 primary key(usage_day,premium)
);
alter table public.voice_ai_monthly enable row level security;
alter table public.voice_ai_global_daily enable row level security;
revoke all on public.voice_ai_monthly,public.voice_ai_global_daily from public,anon,authenticated;
grant select,insert,update on public.voice_ai_monthly,public.voice_ai_global_daily to service_role;
create or replace function public.reserve_voice_ai_usage(p_user_id uuid,p_premium boolean,p_seconds integer)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 d date := (now() at time zone 'UTC')::date;
 m date := date_trunc('month',now() at time zone 'UTC')::date;
 max_requests integer := case when p_premium then 100 else 3 end;
 max_seconds integer := case when p_premium then 7200 else 270 end;
 global_limit integer := case when p_premium then 500 else 30 end;
 v_requests integer;
 v_seconds integer;
 v_global integer;
begin
 if p_user_id is null or p_premium is null or p_seconds is null or p_seconds<1 or p_seconds>90 then
  raise exception 'Invalid voice quota request';
 end if;
 insert into public.voice_ai_global_daily(usage_day,premium,requests) values(d,p_premium,1)
 on conflict(usage_day,premium) do update set requests=public.voice_ai_global_daily.requests+1
 where public.voice_ai_global_daily.requests<global_limit returning requests into v_global;
 if v_global is null then raise exception 'VOICE_GLOBAL_LIMIT' using errcode='P0001'; end if;
 insert into public.voice_ai_monthly(user_id,month_start,premium,requests,seconds) values(p_user_id,m,p_premium,1,p_seconds)
 on conflict(user_id,month_start,premium) do update set requests=public.voice_ai_monthly.requests+1,seconds=public.voice_ai_monthly.seconds+p_seconds
 where public.voice_ai_monthly.requests<max_requests and public.voice_ai_monthly.seconds+p_seconds<=max_seconds
 returning requests,seconds into v_requests,v_seconds;
 if v_requests is null then raise exception 'VOICE_ACCOUNT_LIMIT' using errcode='P0001'; end if;
 return jsonb_build_object('requests',v_requests,'seconds',v_seconds);
end;
$$;
revoke all on function public.reserve_voice_ai_usage(uuid,boolean,integer) from public,anon,authenticated;
grant execute on function public.reserve_voice_ai_usage(uuid,boolean,integer) to service_role;
