import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

/** Keep in sync with the textarea's maxlength in FeedbackDialog.svelte. */
const MAX_MESSAGE_LENGTH = 5000;

/** Reject a body larger than this outright, before parsing it. */
const MAX_BODY_BYTES = 16 * 1024;

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

/**
 * Per-instance rate limiting. This endpoint sends mail to a personal inbox,
 * so an unthrottled POST loop costs real money and floods it.
 *
 * shortcut: in-memory, so the limit is per warm function instance rather than
 * global — a caller spread across instances gets more than RATE_LIMIT_MAX.
 * It still caps the damage from the obvious case (one client hammering one
 * instance) with no new dependency. Move to a shared store if abuse happens
 * in practice.
 */
const recentRequests = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  // Drop whole entries that have aged out, so the map can't grow forever.
  for (const [entryKey, timestamps] of recentRequests) {
    const live = timestamps.filter((t) => t > cutoff);
    if (live.length === 0) recentRequests.delete(entryKey);
    else recentRequests.set(entryKey, live);
  }

  const seen = recentRequests.get(key) ?? [];
  if (seen.length >= RATE_LIMIT_MAX) return true;

  recentRequests.set(key, [...seen, now]);
  return false;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'unknown';
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!process.env.RESEND_API_KEY) {
    console.error('Feedback endpoint called but RESEND_API_KEY is not configured');
    return jsonResponse({ error: 'Feedback is not configured' }, 503);
  }

  if (isRateLimited(clientKey(request))) {
    return jsonResponse({ error: 'Too many messages. Please try again later.' }, 429);
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Message is too long' }, 413);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'Message is too long' }, 413);
  }

  let body: { message?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return jsonResponse({ error: 'Message is required' }, 400);
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse({ error: 'Message is too long' }, 413);
  }

  const { error } = await resend.emails.send({
    from: 'Trailune Feedback <feedback@trailune.laddtnov.xyz>',
    to: ['novytskiyvladislav@proton.me'],
    subject: 'New Trailune feedback',
    html: `<p>${escapeHtml(message).replaceAll('\n', '<br>')}</p>`
  });

  if (error) {
    console.error('Resend failed to send feedback', error);
    return jsonResponse({ error: 'Failed to send feedback' }, 500);
  }

  return jsonResponse({ ok: true }, 200);
}
