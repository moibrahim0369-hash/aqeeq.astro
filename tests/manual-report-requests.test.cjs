// Run with @electric-sql/pglite@0.6.3 available on NODE_PATH; no hosted database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {PGlite} = require('@electric-sql/pglite');

test('manual order and reference isolation, owner transitions, and no automatic fulfillment', async () => {
  const db = new PGlite();
  try {
    const a = '09911111-1111-4111-8111-111111111111';
    const b = '09922222-2222-4222-8222-222222222222';
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key);
      insert into auth.users values ('${a}'),('${b}');
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
      $$;
      create function auth.jwt() returns jsonb language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb
      $$;
      grant usage on schema auth to anon,authenticated,service_role;
    `);
    await db.exec(fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261219182635_manual_report_requests.sql'),'utf8'));
    const actor = async (role, uid = '', ephemeral = false) => {
      await db.exec(`reset role; set role ${role}; set request.jwt.claim.sub = '${uid}'; set request.jwt.claims = '{"is_anonymous":${ephemeral}}'`);
    };
    const orders = 'public.manual_report_requests', refs = 'public.manual_report_transfer_refs';
    const add = (product) => db.query(`insert into ${orders}(product) values ($1) returning id,status`, [product]);
    const proof = (id, ref) => db.query(`insert into ${refs}(request_id,reference) values ($1,$2)`, [id,ref]);
    await actor('anon');
    await assert.rejects(() => add('year-2027'), {code:'42501'});
    await assert.rejects(() => db.query(`select id from ${orders}`), {code:'42501'});
    await actor('authenticated',a,true);
    await assert.rejects(() => add('year-2027'), {code:'42501'});
    await actor('authenticated',a);
    await assert.rejects(() => add('other'), {code:'23514'});
    const [{id,status}] = (await add('year-2027')).rows;
    assert.equal(status,'requested');
    await assert.rejects(() => add('year-2027'), {code:'23505'});
    await assert.rejects(() => proof(id,'TEST-123'), {code:'42501'});
    await assert.rejects(() => db.query(`update ${orders} set status='verified' where id=$1`,[id]), {code:'42501'});
    await assert.rejects(() => db.query(`insert into ${orders}(user_id,product) values ($1,'karmic-tail')`,[b]), {code:'42501'});
    await actor('service_role');
    await assert.rejects(() => db.query(`update ${orders} set status='quoted' where id=$1`,[id]), {code:'23514'});
    await db.query(`update ${orders} set status='quoted',amount_minor=12345,currency='EGP', transfer_details='SYNTHETIC DEMO ONLY' where id=$1`,[id]);
    await actor('authenticated',b);
    assert.deepEqual((await db.query(`select id,transfer_details from ${orders}`)).rows,[]);
    await assert.rejects(() => proof(id,'TEST-123'), {code:'42501'});
    await actor('authenticated',a);
    await assert.rejects(() => proof(id,'<img>'), {code:'23514'});
    await proof(id,'TEST-١٢٣');
    await assert.rejects(() => proof(id,'OTHER-123'), {code:'23505'});
    assert.equal((await db.query(`select status from ${orders}`)).rows[0].status,'quoted');
    assert.equal((await db.query(`select request_id from ${refs}`)).rows[0].request_id,id);
    await assert.rejects(() => db.query(`select reference from ${refs}`), {code:'42501'});
    await actor('authenticated',b);
    assert.deepEqual((await db.query(`select request_id from ${refs}`)).rows,[]);
    await actor('service_role');
    assert.equal((await db.query(`select reference from ${refs}`)).rows[0].reference,'TEST-١٢٣');
    await db.query(`update ${orders} set status='verified' where id=$1`,[id]);
    await actor('authenticated',a);
    assert.equal((await db.query(`select status from ${orders} where id=$1`,[id])).rows[0].status,'verified');
  } finally { await db.close(); }
});
