/**
 * @jest-environment node
 */
import { identifyCaller, bearerOf, safeEqual, clip, ADMIN_ID } from '../supabase/functions/_shared/callerAuth.js';

const req = (auth) => ({ headers: { get: (k) => (k.toLowerCase() === 'authorization' ? auth : null) } });
const opts = (userResp) => ({
  supaUrl: 'https://x.supabase.co', serviceKey: 'SERVICE.KEY.123', anonKey: 'ANON.KEY.456',
  fetchFn: jest.fn(async () => userResp),
});
const ok = (body) => ({ ok: true, json: async () => body });

test('ohne Header oder mit Muell: null', async () => {
  expect(await identifyCaller(req(''), opts(ok({ id: 'u' })))).toBeNull();
  expect(await identifyCaller(req('Basic abc'), opts(ok({ id: 'u' })))).toBeNull();
});
test('anon-Key ist KEIN Nutzer und fragt den Server gar nicht erst', async () => {
  const o = opts(ok({ id: 'u' }));
  expect(await identifyCaller(req('Bearer ANON.KEY.456'), o)).toBeNull();
  expect(o.fetchFn).not.toHaveBeenCalled();
});
test('service_role-Key = Server-Aufruf', async () => {
  expect(await identifyCaller(req('Bearer SERVICE.KEY.123'), opts(ok({})))).toEqual({ kind: 'service' });
});
test('gueltiger Nutzer-Token', async () => {
  expect(await identifyCaller(req('Bearer user.jwt'), opts(ok({ id: 'abc' })))).toEqual({ kind: 'user', id: 'abc', isAdmin: false });
  expect(await identifyCaller(req('bearer user.jwt'), opts(ok({ id: ADMIN_ID })))).toEqual({ kind: 'user', id: ADMIN_ID, isAdmin: true });
});
test('abgelaufener Token oder Netzfehler: null', async () => {
  expect(await identifyCaller(req('Bearer old'), opts({ ok: false, json: async () => ({}) }))).toBeNull();
  const o = opts(null); o.fetchFn = jest.fn(async () => { throw new Error('down'); });
  expect(await identifyCaller(req('Bearer x'), o)).toBeNull();
});
test('Hilfen', () => {
  expect(bearerOf(req('Bearer  t1 '))).toBe('t1');
  expect(safeEqual('a', 'a')).toBe(true); expect(safeEqual('a', 'b')).toBe(false); expect(safeEqual('', '')).toBe(false);
  expect(clip('x'.repeat(10), 4)).toBe('xxxx'); expect(clip(null, 3)).toBe('');
});
