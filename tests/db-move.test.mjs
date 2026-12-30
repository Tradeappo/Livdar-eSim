import test from 'node:test';
import assert from 'node:assert/strict';
import { READ_ONLY, compareSequences, compareStates, connEnv, parseSnapshotOutput, snapshotScript } from '../scripts/cf-migrate/db-move.mjs';

const URL_A = 'postgresql://u:p@host.example/db?sslmode=require';

test('source connections are opened read-only, others are not', () => {
  assert.equal(connEnv(URL_A).PGOPTIONS, undefined);
  READ_ONLY.add(URL_A);
  try {
    assert.equal(connEnv(URL_A).PGOPTIONS, '-c default_transaction_read_only=on');
    assert.equal(connEnv('postgresql://u:p@other.example/db').PGOPTIONS, undefined);
  } finally { READ_ONLY.delete(URL_A); }
});

test('snapshot script dumps the exported snapshot and checksums inside the same read-only transaction', () => {
  const sql = snapshotScript([['public', 'Order'], ['app', "it's"]], "/tmp/x y/db.dump");
  const lines = sql.split('\n');
  assert.equal(lines[0], 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;');
  assert.match(sql, /SELECT pg_export_snapshot\(\) AS livdar_snap \\gset/);
  assert.match(sql, /\\! pg_dump -Fc --no-owner --no-acl --snapshot="\$LIVDAR_SNAP" -f '\/tmp\/x y\/db\.dump'/);
  assert.ok(sql.indexOf('pg_dump') < sql.indexOf('@@schema'), 'dump runs before the checksums');
  assert.match(sql, /FROM "public"\."Order" r/);
  assert.match(sql, /FROM "app"\."it's" r/);
  assert.equal(lines.filter(Boolean).at(-1), 'COMMIT;');
  assert.doesNotMatch(sql, /INSERT|UPDATE|DELETE|DROP|TRUNCATE/i);
});

test('snapshot output parser reads every section, wherever the dump marker lands', () => {
  const out = ['@@schema', 'abc', '@@dump ok', '@@extensions', '', '@@sequences', 'public.a_id_seq=7', 'public.b_id_seq=null', '',
    '@@table public.a', '3\tsum1', '@@table public.b', '0\td41d8cd98f00b204e9800998ecf8427e', '@@end', ''].join('\n');
  const st = parseSnapshotOutput(out);
  assert.equal(st.dumped, true);
  assert.equal(st.schema, 'abc');
  assert.equal(st.extensions, '');
  assert.deepEqual(st.sequences, ['public.a_id_seq=7', 'public.b_id_seq=null']);
  assert.deepEqual(st.sums['public.a'], { rows: 3, sum: 'sum1' });
  assert.equal(st.sums['public.b'].rows, 0);
  assert.equal(parseSnapshotOutput('@@dump failed\n@@end\n').dumped, false);
  assert.throws(() => parseSnapshotOutput('@@schema\nabc\n'), /did not finish/);
});

test('sequences: a live source may be ahead of the copy only in snapshot mode', () => {
  const src = ['public.a=10', 'public.b=null'];
  assert.equal(compareSequences(src, ['public.a=10', 'public.b=null']), 0);
  assert.equal(compareSequences(src, ['public.a=8', 'public.b=null']), 1);
  assert.equal(compareSequences(src, ['public.a=8', 'public.b=null'], true), 0);
  assert.equal(compareSequences(src, ['public.a=11', 'public.b=null'], true), 1, 'copy ahead of the source');
  assert.equal(compareSequences(src, ['public.a=10'], true), 1, 'missing sequence');
  assert.equal(compareSequences(['public.a=null'], ['public.a=3'], true), 1);
});

test('compareStates still flags row and content differences in snapshot mode', () => {
  const a = { schema: 's', extensions: '', sequences: [], sums: { 't': { rows: 2, sum: 'x' } } };
  assert.deepEqual(compareStates(a, structuredClone(a), { sequencesMayAdvance: true }), []);
  assert.match(compareStates(a, { ...a, sums: { t: { rows: 2, sum: 'y' } } }, { sequencesMayAdvance: true })[0], /different content/);
  assert.match(compareStates(a, { ...a, sums: { t: { rows: 1, sum: 'x' } } })[0], /2 vs 1 rows/);
});
