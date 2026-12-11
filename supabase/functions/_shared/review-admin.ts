import { createClient } from 'npm:@supabase/supabase-js@2';

/** Review mode is owner-only: a signed-in user whose account is listed in app_admins.
 *  Anyone else (anonymous, ordinary signed-in user) is refused. */
export async function isReviewAdmin(req: Request, admin: any, url: string, anon: string): Promise<boolean> {
  try {
    const authz = req.headers.get('Authorization') || '';
    const token = authz.replace(/^Bearer\s+/i, '').trim();
    if (!token || token.split('.').length !== 3) return false;
    const { data: ud, error } = await admin.auth.getUser(token);
    if (error || !ud?.user) return false;
    const sb = createClient(url, anon, { global: { headers: { Authorization: 'Bearer ' + token } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: isAdmin, error: ae } = await sb.rpc('is_app_admin');
    return !ae && isAdmin === true;
  } catch { return false; }
}
