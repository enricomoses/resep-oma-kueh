import { readFile } from 'node:fs/promises';

import { repositoryRoot, requireCli } from './db/cli.mjs';
import { businessTables, getLocalHarness, sql } from './db/local-harness.mjs';

const [action, ...flags] = process.argv.slice(2);
if (
  !['start', 'reset'].includes(action) ||
  flags.length ||
  process.env.BAKERY_DB_POLICY_TEST
)
  throw new Error(
    'Only bakery local start/reset without extra flags is allowed.',
  );

if (action === 'start') {
  console.log('Starting bakery LOCAL stack; credential output withheld.');
  await requireCli([
    'start',
    '--exclude',
    'realtime,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor',
  ]);
  await getLocalHarness();
  await requireCli(['migration', 'up']);
  const isEmpty =
    sql(
      `select (${businessTables.map((table) => `(select count(*) from public.${table})`).join('+')}=0);`,
    ) === 't';
  if (isEmpty) {
    sql(await readFile(new URL('supabase/seed.sql', repositoryRoot), 'utf8'));
    console.log('Bakery LOCAL database seeded with official catalog data.');
  } else {
    console.log(
      'Existing local data preserved; seed skipped. Use reset to re-seed from scratch.',
    );
  }
} else {
  await getLocalHarness();
  console.log(
    'RESET LOCAL ONLY 127.0.0.1:54322: deletes all bakery local database data and reapplies migrations + official catalog seed. No hosted target.',
  );
  await requireCli(['db', 'reset']);
  console.log('Bakery LOCAL database reset and seeded cleanly.');
}
