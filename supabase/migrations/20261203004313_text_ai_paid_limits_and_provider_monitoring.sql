create table if not exists public.text_ai_paid_global_daily (
 usage_day date primary key, used integer not null default 0 check(used between 0 and 60)
);
create table if not exists public.text_ai_provider_daily (
 usage_day date not null, provider text not null check(provider in ('Gemini','Groq','Cloudflare','OpenRouter')),
 attempts integer not null default 0 check(attempts>=0), succeeded integer not null default 0 check(succeeded>=0),
 failed integer not null default 0 check(failed>=0), probes integer not null default 0 check(probes between 0 and 1),
 probe_status text not null default 'not tested' check(probe_status in ('not tested','pending','success','failed')),
 primary key(usage_day,provider), check(succeeded+failed<=attempts)
);
alter table public.text_ai_paid_global_daily enable row level security;
alter table public.text_ai_provider_daily enable row level security;
revoke all on public.text_ai_paid_global_daily,public.text_ai_provider_daily from public,anon,authenticated;
grant select,insert,update on public.text_ai_paid_global_daily,public.text_ai_provider_daily to service_role;
grant select,insert,update on public.social_ai_usage_daily,public.social_ai_global_daily to service_role;
create or replace function public.reserve_social_ai_usage_v2(p_user_id uuid,p_paid boolean)
returns integer language plpgsql security invoker set search_path='' as $$
declare d date:=(now() at time zone 'UTC')::date; g integer; u integer;
begin
 if p_user_id is null or p_paid is null then raise exception 'Invalid account';end if;
 if not p_paid then return public.reserve_social_ai_usage(p_user_id);end if;
 insert into public.text_ai_paid_global_daily(usage_day,used) values(d,1)
 on conflict(usage_day) do update set used=public.text_ai_paid_global_daily.used+1 where public.text_ai_paid_global_daily.used<60 returning used into g;
 if g is null then raise exception 'Paid site capacity reached' using errcode='P0001';end if;
 insert into public.social_ai_usage_daily(user_id,usage_day,used) values(p_user_id,d,1)
 on conflict(user_id,usage_day) do update set used=public.social_ai_usage_daily.used+1 where public.social_ai_usage_daily.used<30 returning used into u;
 if u is null then raise exception 'Account AI daily quota reached' using errcode='P0001';end if;
 return u;
end $$;
create or replace function public.reserve_text_ai_provider(p_provider text,p_probe boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare d date:=(now() at time zone 'UTC')::date; cap integer; reserved integer;
begin
 cap:=case p_provider when 'Gemini' then 40 when 'Groq' then 60 when 'Cloudflare' then 30 when 'OpenRouter' then 30 else 0 end;
 if cap=0 or p_probe is null then return false;end if;
 insert into public.text_ai_provider_daily(usage_day,provider,attempts,probes,probe_status) values(d,p_provider,1,case when p_probe then 1 else 0 end,case when p_probe then 'pending' else 'not tested' end)
 on conflict(usage_day,provider) do update set attempts=public.text_ai_provider_daily.attempts+1,probes=public.text_ai_provider_daily.probes+case when p_probe then 1 else 0 end,probe_status=case when p_probe then 'pending' else public.text_ai_provider_daily.probe_status end
 where public.text_ai_provider_daily.attempts<cap and (not p_probe or public.text_ai_provider_daily.probes=0)
 returning attempts into reserved;
 return reserved is not null;
end $$;
create or replace function public.finish_text_ai_provider(p_provider text,p_day date,p_success boolean,p_probe boolean)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_success is null or p_probe is null or p_day is null or p_day not between (now() at time zone 'UTC')::date-1 and (now() at time zone 'UTC')::date then return;end if;
 update public.text_ai_provider_daily set succeeded=succeeded+case when p_success then 1 else 0 end,failed=failed+case when p_success then 0 else 1 end,probe_status=case when p_probe then (case when p_success then 'success' else 'failed' end) else probe_status end
 where usage_day=p_day and provider=p_provider and succeeded+failed<attempts and (not p_probe or probe_status='pending');
end $$;
revoke all on function public.reserve_social_ai_usage_v2(uuid,boolean),public.reserve_text_ai_provider(text,boolean),public.finish_text_ai_provider(text,date,boolean,boolean) from public,anon,authenticated;
grant execute on function public.reserve_social_ai_usage_v2(uuid,boolean),public.reserve_text_ai_provider(text,boolean),public.finish_text_ai_provider(text,date,boolean,boolean) to service_role;
