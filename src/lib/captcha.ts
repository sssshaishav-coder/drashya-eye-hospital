import 'server-only';
/** Cloudflare Turnstile verification. Skipped (returns true) until TURNSTILE_SECRET_KEY is set. */
export async function verifyCaptcha(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const j = (await r.json()) as { success: boolean };
  return j.success;
}
