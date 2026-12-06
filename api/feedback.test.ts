import { describe, it, expect, vi, beforeAll } from 'vitest';

let sent = 0;
vi.mock('resend', () => ({
  Resend: class {
    emails = {
      send: async () => {
        sent += 1;
        return { error: null };
      }
    };
  }
}));

beforeAll(() => {
  process.env.RESEND_API_KEY = 'test-key';
});

const req = (body: unknown, ip: string) =>
  new Request('http://x/api/feedback', {
    method: 'POST',
    headers: { 'x-forwarded-for': ip, 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });

describe('POST /api/feedback', () => {
  it('behaves correctly across inputs', async () => {
    const { POST } = await import('./feedback');
    const status = async (r: Promise<Response>) => (await r).status;

    expect(await status(POST(req({ message: 'hello' }, 'a')))).toBe(200);
    expect(await status(POST(req({ message: '   ' }, 'b')))).toBe(400);
    expect(await status(POST(req({}, 'c')))).toBe(400);
    expect(await status(POST(req('{nope', 'd')))).toBe(400);
    expect(await status(POST(req({ message: 'x'.repeat(6000) }, 'e')))).toBe(413);
    expect(await status(POST(req({ message: 'x'.repeat(200000) }, 'f')))).toBe(413);

    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push(await status(POST(req({ message: 'spam' }, '9.9.9.9'))));
    console.log('rate-limit sequence for one IP:', codes.join(', '));
    expect(codes.filter((c) => c === 200)).toHaveLength(5);
    expect(codes.filter((c) => c === 429)).toHaveLength(2);

    console.log('emails actually sent:', sent);
    expect(sent).toBe(6); // 1 valid + 5 before the limit; nothing oversized or throttled sent
  });

  it('returns 503 when the API key is missing', async () => {
    const saved = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    const { POST } = await import('./feedback');
    expect((await POST(req({ message: 'hi' }, 'z'))).status).toBe(503);
    process.env.RESEND_API_KEY = saved;
  });
});
