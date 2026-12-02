-- 逾時且無人接手的異常通知機構負責人。原異常是唯一待辦，不另外複製一筆任務。
create index app_state_unacknowledged_issue_idx on public.app_state (created_at, id)
  where collection = 'issues' and not deleted
    and data->>'status' = 'open' and data->>'requiresDispatch' = 'true'
    and nullif(data->>'acknowledgedAt', '') is null;

create function app.escalate_unacknowledged_issues()
returns integer
language plpgsql security definer set search_path = pg_catalog, pg_temp
as $$
declare
  item record;
  sent integer := 0;
begin
  if app.current_user_id() is not null then
    raise exception '只有排程可以執行異常逾時通知' using errcode = '42501';
  end if;

  for item in
    select i.id, i.organization_id, i.trip_id, m.user_id
    from public.app_state i
    join public.memberships m on m.organization_id = i.organization_id
      and m.role = 'owner' and m.status = 'active'
    join public.users u on u.id = m.user_id and u.active
    join public.organizations o on o.id = i.organization_id and o.active
    where i.collection = 'issues' and not i.deleted
      and i.data->>'status' = 'open' and i.data->>'requiresDispatch' = 'true'
      and nullif(i.data->>'acknowledgedAt', '') is null
      and app.try_timestamptz(i.data->>'ackDueAt') <= now()
      and not exists (
        select 1 from public.notifications n
        where n.dedupe_key = 'issue_ack_overdue:' || i.id
      )
    order by i.created_at, i.id
    limit 100
    for update of i skip locked
  loop
    if app.enqueue_notification(item.user_id, item.organization_id, null, item.trip_id,
      'issue_ack_overdue', 'issue_ack_overdue', jsonb_build_object('issueId', item.id),
      'issue_escalation', 'issue_ack_overdue:' || item.id) is not null then
      sent := sent + 1;
    end if;
  end loop;
  return sent;
end $$;

revoke all on function app.escalate_unacknowledged_issues() from public;
grant execute on function app.escalate_unacknowledged_issues() to care_ride_app;
