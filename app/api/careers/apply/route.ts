import { NextResponse } from 'next/server';
import { validateApplication, normalizeImprint, type ApplicationInput } from '@/lib/careers';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 20_000;
const TABLE = 'st_artist_applications';

// A light per-address limit. It lives in memory, so each server instance counts
// on its own; it slows down simple floods without needing another service.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    hits.forEach((times, key) => {
      if (times.every((t: number) => now - t >= WINDOW_MS)) hits.delete(key);
    });
  }
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-nf-client-connection-ip') || request.headers.get('x-forwarded-for') || '';
  return forwarded.split(',')[0].trim() || 'unknown';
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Sends the "we have your portfolio" email through Resend. It is optional: with
 * no key or sender set it does nothing, and a failure here never stops the
 * application from being saved.
 */
async function sendConfirmation(app: ApplicationInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CAREERS_FROM_EMAIL;
  if (!apiKey || !from) return;

  const first = escapeHtml(app.full_name.split(/\s+/)[0] || 'there');
  const role = escapeHtml(app.primary_role);
  const html = `<!doctype html><html><body style="margin:0;background:#0E0E10;font-family:Arial,Helvetica,sans-serif;color:#ffffff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0E0E10"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#1C1C21;border:1px solid #2A2A32;border-top:4px solid #F5B800">
<tr><td style="padding:32px">
<p style="margin:0 0 8px;font-size:12px;letter-spacing:3px;color:#F5B800">SPARKTHUNDER PUBLISHING &amp; PRODUCTIONS</p>
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">Application received</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#d4d4d8">Hi ${first}, thank you for applying for the <strong>${role}</strong> role. We have your portfolio and sequential samples.</p>
<p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#d4d4d8"><strong>What happens next</strong></p>
<ol style="margin:0 0 16px;padding-left:20px;font-size:15px;line-height:1.7;color:#d4d4d8">
<li>Our production team reviews your portfolio and sequential pages.</li>
<li>Shortlisted artists are invited to a paid 1-to-2 page script test.</li>
<li>After the test, we agree rates and milestones before any full-issue contract.</li>
</ol>
<p style="margin:0;font-size:13px;line-height:1.6;color:#9A9CA8">We read every application, but only contact shortlisted artists. You do not need to reply to this email.</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = `Hi ${app.full_name.split(/\s+/)[0] || 'there'},\n\nThank you for applying for the ${app.primary_role} role at Sparkthunder Publishing & Productions. We have your portfolio and sequential samples.\n\nWhat happens next:\n1. Our production team reviews your portfolio and sequential pages.\n2. Shortlisted artists are invited to a paid 1-to-2 page script test.\n3. After the test, we agree rates and milestones before any full-issue contract.\n\nWe read every application, but only contact shortlisted artists. You do not need to reply to this email.`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [app.email], subject: 'We received your Sparkthunder application', html, text }),
    });
    if (!res.ok) console.error('careers confirmation email failed', res.status);
  } catch (error) {
    console.error('careers confirmation email failed', error instanceof Error ? error.message : 'unknown error');
  }
}

export async function POST(request: Request) {
  if (!(request.headers.get('content-type') ?? '').toLowerCase().includes('application/json')) {
    return json({ ok: false, message: 'Unsupported request.' }, 415);
  }

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) return json({ ok: false, message: 'That submission is too large.' }, 413);

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false, message: 'Could not read your submission.' }, 400);
  }
  if (raw.length > MAX_BODY_BYTES) return json({ ok: false, message: 'That submission is too large.' }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, message: 'Could not read your submission.' }, 400);
  }

  // Bots fill the hidden field. Pretend it worked so they learn nothing.
  const honeypot = (body as { website_url?: unknown } | null)?.website_url;
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return json({ ok: true });

  if (tooMany(clientIp(request))) {
    return json({ ok: false, message: 'Too many submissions from this connection. Please try again in a few minutes.' }, 429);
  }

  const result = validateApplication(body);
  if (!result.ok) return json({ ok: false, errors: result.errors }, 422);
  const application = result.data;

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error('careers apply: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set');
    return json({ ok: false, message: 'Applications are temporarily unavailable. Please try again later.' }, 503);
  }

  // The same person sending twice in a day is saved once. They still see success.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data: existing, error: lookupError } = await supabase
    .from(TABLE)
    .select('id')
    .eq('email', application.email)
    .gte('created_at', since)
    .limit(1);
  if (lookupError) {
    console.error('careers apply lookup failed', lookupError.message);
    return json({ ok: false, message: 'We could not save your application. Please try again in a moment.' }, 500);
  }
  if (existing && existing.length > 0) return json({ ok: true });

  const { error } = await supabase.from(TABLE).insert({
    full_name: application.full_name,
    email: application.email,
    location_timezone: application.location_timezone,
    primary_role: application.primary_role,
    preferred_imprint: application.preferred_imprint,
    referring_imprint: normalizeImprint(application.referring_imprint) ?? 'direct',
    portfolio_url: application.portfolio_url,
    sequential_sample_url: application.sequential_sample_url,
    page_rate: application.page_rate,
    weekly_capacity: application.weekly_capacity,
    notes: application.notes || null,
    human_art_wfh_agreed: application.human_art_wfh_agreed,
  });
  if (error) {
    console.error('careers apply insert failed', error.message);
    return json({ ok: false, message: 'We could not save your application. Please try again in a moment.' }, 500);
  }

  await sendConfirmation(application);
  return json({ ok: true });
}
