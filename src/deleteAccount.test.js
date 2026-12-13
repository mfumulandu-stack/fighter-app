/**
 * @jest-environment node
 */
import { deleteAccount } from '../supabase/functions/delete-account/logic.js';

const res = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
const base = { uid: 'u-1', supaUrl: 'https://x.supabase.co', serviceKey: 'SVC' };

test('Reihenfolge: Daten, Fotos, Login', async () => {
  const f = jest.fn()
    .mockResolvedValueOnce(res(200, ['a.jpg', 'b.jpg']))
    .mockResolvedValueOnce(res(200, []))
    .mockResolvedValueOnce(res(200, {}));
  const r = await deleteAccount({ ...base, fetchFn: f });
  expect(r).toEqual({ ok: true, filesDeleted: 2, filesFailed: false });
  expect(f.mock.calls[0][0]).toBe('https://x.supabase.co/rest/v1/rpc/delete_account_data');
  expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ target_uid: 'u-1' });
  expect(f.mock.calls[1][1].method).toBe('DELETE');
  expect(JSON.parse(f.mock.calls[1][1].body)).toEqual({ prefixes: ['a.jpg', 'b.jpg'] });
  expect(f.mock.calls[2][0]).toBe('https://x.supabase.co/auth/v1/admin/users/u-1');
  expect(f.mock.calls[0][1].headers.Authorization).toBe('Bearer SVC');
});
test('Scheitert das Daten-Loeschen, wird nichts weiter geloescht', async () => {
  const f = jest.fn().mockResolvedValueOnce(res(500, {}));
  expect(await deleteAccount({ ...base, fetchFn: f })).toEqual({ ok: false, step: 'data', status: 500 });
  expect(f).toHaveBeenCalledTimes(1);
});
test('Foto-Fehler stoppt die Loeschung nicht, wird aber gemeldet', async () => {
  const f = jest.fn().mockResolvedValueOnce(res(200, ['a.jpg'])).mockResolvedValueOnce(res(400, {})).mockResolvedValueOnce(res(200, {}));
  expect(await deleteAccount({ ...base, fetchFn: f })).toEqual({ ok: true, filesDeleted: 0, filesFailed: true });
});
test('ohne Fotos direkt Login loeschen; Login-Fehler wird gemeldet', async () => {
  const f = jest.fn().mockResolvedValueOnce(res(200, [])).mockResolvedValueOnce(res(500, {}));
  expect(await deleteAccount({ ...base, fetchFn: f })).toEqual({ ok: false, step: 'auth', status: 500, filesDeleted: 0 });
  expect(f).toHaveBeenCalledTimes(2);
});
