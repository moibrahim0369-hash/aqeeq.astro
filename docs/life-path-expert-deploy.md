# Life Path private expert deployment contract

Scope: **owner-only Egyptian readings** on the direct individual and compatibility
Life Path routes. No PDF, checkout, price, calculation, rewrite of public reading
or changes to Matrix are included.

Files to copy into the repository (code and migration only):

- `assets/js/life-path-expert.js` (small gate and inline owner navigation)
- `assets/js/life-path-expert-session.js` (lazy section access and renderer)
- `supabase/migrations/20261223181553_life_path_expert_owner_only.sql`
- `tests/life-path-expert-session.test.cjs` (synthetic fixtures)
- this document

In `life-path/index.html` and `life-path-compatibility/index.html`, include
the entry after the public editorial adapter, as a deferred local script with the
cache-busting SHA256 prefix. Do not include in unrelated routes or in the
public editorial corpus. Only the code files are public. Do **not** copy the
Egyptian text sources, generated insert SQL, import artifacts or private tests
containing authentic prose into the repository.

## Native planner

`window.AqLifeEditorialPlan.collect(out,item)` must be the same planner as the
public-reading layer and return:

```js
{version:'life-path-editorial-v1', section:'core', title:'عنوان القسم',
 records:[{key:'individual/core/11',label:'الموضع',value:'11'}]}
```

Version defaults to `life-path-editorial-v1` for a planner with no explicit
`version`. Every record's key must match the corresponding private row. A
section may have more than one source (e.g. distinct name roles; two people;
four peaks or challenges). Keep exact native order and duplicates when they
have different labels. No new numerology from the expert UI. Use DOM
`textContent` and native result data rather than visibility-sensitive `innerText`
because the public reading column is hidden while the expert tab is selected.

A missing plan (e.g. no optional name) produces an unavailable section card,
not an unrelated reading. For a non-empty plan with any missing row, the whole
section fails closed with a clear message, never a partial reading or a Fusha
fallback. The private renderer uses DOM text only, never interprets HTML.

Canonical keys agreed with the public planner:

- `individual/<section>/<number>`
- `compat/<love|family|business>/roles/<number>/<section>`
- `compat/<mode>/pairs/<lower-base>_<higher-base>`
- `compat/<mode>/core/<0–8>`, `compat/<mode>/daily/<0–8>`
- `compat/<mode>/composite/<1–9>`
- `compat/<mode>/master/person/<11|22|33>`
- `compat/<mode>/master/composite/11`
- `compat/<mode>/karmic/<13|14|16|19>`

## Private storage

After explicit approval and review, apply the migration using the existing
Supabase project. It depends on the established, owner-account-restricted
`public.is_matrix_expert_owner()` from the Matrix migration. No additional
account should be granted. Do not grant the table to anonymous users. An ordinary
authenticated administrator also receives zero rows; service_role is for
controlled import only and must never be provided to the browser.

Import only editorially approved records as a separate private deployment step:

```json
{
  "reading_key": "individual/core/11",
  "source_version": "life-path-editorial-v1",
  "payload": {
    "schemaVersion": 1,
    "readingKey": "individual/core/11",
    "sourceVersion": "life-path-editorial-v1",
    "locale": "ar-EG",
    "status": "approved",
    "title": "عنوان",
    "blocks": [{"heading": "عنوان فرعي", "paragraphs": ["النص المصري"]}],
    "questions": ["سؤال؟"]
  }
}
```

Grant verification: anonymous SELECT unavailable, authenticated non-owner
RLS returns zero, owner can select approved exact keys, authenticated cannot
INSERT/UPDATE/DELETE. Confirm coverage and content validity before publishing
the UI. On a new editorial version, use a new `source_version` in both the native
planner and rows; do not silently reuse another version.

## Test

`node tests/life-path-expert-session.test.cjs` (synthetic mocked owner/RLS client,
no live account or production data): owner-only mount, zero queries before open,
exact selected keys/version/locale/status, missing row fail-closed, stale
recalculation, compatibility key, sign-out purge.

The UI is isolated from the public reading-pause legacy rule (which handles
all native `#lpresult details`); expert sections instead render dedicated
`article` + button controls with ARIA-expanded. Existing result/map, edit and
public accordions are not removed or replaced. In expert mode only the public
reading list's display is temporarily suppressed; exiting or sign-out restores
its original style. Verification is repeated on every section load, on session
events, and periodically while the expert panel is active.

### Preflight and postflight SQL (read-only checks)

Preflight run against the selected Supabase project successfully before the
migration: the owner table and owner check exist, the table has RLS, exactly one
explicit owner exists, authenticated can execute the check, anon cannot, and
the new Life Path table did not yet exist. The existing SQL owner check is
SECURITY INVOKER, STABLE, and checks auth.uid() plus app admin and explicit
membership. **No live writes were performed.**

Before publication, after the approved migration/import, these read-only
checks must all produce the expected result:

```sql
select c.relrowsecurity as rls,
 has_table_privilege('anon','public.life_path_expert_dialect','SELECT') as anon_read,
 has_table_privilege('authenticated','public.life_path_expert_dialect','SELECT') as auth_read,
 has_table_privilege('authenticated','public.life_path_expert_dialect','INSERT') as auth_insert,
 has_table_privilege('authenticated','public.life_path_expert_dialect','UPDATE') as auth_update,
 has_table_privilege('authenticated','public.life_path_expert_dialect','DELETE') as auth_delete
 from pg_class c where c.oid=to_regclass('public.life_path_expert_dialect');
-- Expect true, false, true, false, false, false.

select policyname, roles, cmd, qual, with_check from pg_policies
where schemaname='public' and tablename='life_path_expert_dialect';
-- Expect one authenticated SELECT policy, constrained by is_matrix_expert_owner().

select source_version,count(*) as records,
 count(distinct reading_key) as distinct_keys
from public.life_path_expert_dialect group by source_version;
-- Compare exact keys/count against private approved manifest; no prose returned.
```

Also simulate authenticated owner and non-owner in separate transactions, using
trusted exact owner claims and a random non-owner test UUID as prior Matrix
verification. Use only SELECT count/boolean, with rollback; verify owner can see
an exact target key and non-owner cannot even with application-admin status.
Never print the owner UUID or private text in the report. Test the browser
session for the owner only if an authorized signed-in session already exists;
otherwise explicitly distinguish mock/JWT tests from live owner login.
