-- 0089: make every cron job read the shared cron secret live.
--
-- WHY. Many pg_cron jobs were created with the x-cron-secret VALUE baked into
-- their command (0040 agent-schedule-runner and the migrations that copied it).
-- That literal matches neither the CRON_SECRET Edge Function secret nor
-- integration_settings.cron_secret on the live project, so checkCronSecret()
-- (functions/_shared/cron-auth.ts) answers 401 on every tick: observed on
-- 2026-12-01/02, ~287 calls a day each for agent-schedule-runner,
-- automation-engine-runner and receipt-drive-sync, 24 a day for the hourly jobs.
-- The jobs that read integration_settings.cron_secret live (system-health-check,
-- the 0087 chat jobs, ...) are the ones that work.
--
-- WHAT. For each cron job whose command still carries a literal secret, rewrite
-- ONLY that header value to `(select value from integration_settings where key =
-- 'cron_secret')`, the pattern of 0015 / 0026. Schedules, URLs and bodies are
-- untouched. No secret is written anywhere by this file.
--
-- SAFETY.
--  * Idempotent: once rewritten, a command no longer matches the pattern.
--  * Aborts (changes nothing) if integration_settings.cron_secret is missing or
--    empty, because the rewritten jobs would then send NULL.
--  * v_only restricts a run to named jobs (phase the roll-out); null = all.
--  * Jobs that were silently dead START RUNNING on their next tick. Several are
--    customer-facing (payment-followup, winback, reschedule-assistant,
--    content-publish, coo-agent ...). Read the list printed by the NOTICEs.
--  * Functions deployed with verify_jwt = true (automation-engine-runner,
--    ai-briefing-runner, marketing-*, receipt-drive-sync) can still be refused
--    by the gateway: cron sends no Authorization header. This file does not
--    touch that; check function_edge_logs after the next tick.
--
-- UNDO. Re-run the job's original scheduling statement from the migration that
-- created it (cron.alter_job with the old command); those carry the old literal,
-- which is rejected anyway.

do $$
declare
  v_only text[] := null;   -- e.g. array['agent-schedule-runner'] for a first phase
  r record;
  v_new text;
  v_fixed int := 0;
begin
  if not exists (
    select 1 from integration_settings
    where key = 'cron_secret' and coalesce(length(value), 0) >= 32
  ) then
    raise exception 'integration_settings.cron_secret is missing or too short; nothing changed';
  end if;

  for r in
    select jobid, jobname, command
    from cron.job
    where command ~ $re$'x-cron-secret',\s*'[0-9a-fA-F]{32,}'$re$
      and (v_only is null or jobname = any (v_only))
    order by jobid
  loop
    v_new := regexp_replace(
      r.command,
      $re$'x-cron-secret',\s*'[0-9a-fA-F]{32,}'$re$,
      $new$'x-cron-secret', (select value from integration_settings where key = 'cron_secret')$new$
    );
    perform cron.alter_job(job_id := r.jobid, command := v_new);
    v_fixed := v_fixed + 1;
    raise notice 'cron job % (%) now reads cron_secret live', r.jobid, r.jobname;
  end loop;

  raise notice 'rewrote % cron job(s)', v_fixed;
end
$$;

-- Read-back: jobs that still embed a literal (expect none when v_only is null).
select jobid, jobname
from cron.job
where command ~ $re$'x-cron-secret',\s*'[0-9a-fA-F]{32,}'$re$
order by jobid;
