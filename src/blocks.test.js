import { fetchBlockState, setBlock, requestAccountDeletion } from './blocks';

const res = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

test('Block-Status lesen', async () => {
  const f = jest.fn(async () => res(200, [{ blocked: ['a'], blocked_by: ['b', 'c'] }]));
  expect(await fetchBlockState('t', f)).toEqual({ blocked: ['a'], blockedBy: ['b', 'c'] });
  expect(f.mock.calls[0][0]).toContain('/rest/v1/rpc/my_block_state');
  expect(await fetchBlockState('t', jest.fn(async () => res(404, {})))).toBeNull();
  expect(await fetchBlockState('t', jest.fn(async () => res(200, [])))).toEqual({ blocked: [], blockedBy: [] });
});
test('Blockieren und Entsperren', async () => {
  const f = jest.fn(async () => res(201, null));
  expect(await setBlock('t', 'me', 'x', true, f)).toBe(true);
  expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ blocker_id: 'me', blocked_id: 'x' });
  const g = jest.fn(async () => res(204, null));
  expect(await setBlock('t', 'me', 'x', false, g)).toBe(true);
  expect(g.mock.calls[0][0]).toContain('blocker_id=eq.me&blocked_id=eq.x');
  expect(await setBlock('t', null, 'x', true, f)).toBe(false);
  expect(await setBlock('t', 'me', 'x', true, jest.fn(async () => res(403, {})))).toBe(false);
});
test('Konto-Loeschung meldet nur echten Erfolg', async () => {
  expect(await requestAccountDeletion('t', jest.fn(async () => res(200, { ok: true })))).toBe(true);
  expect(await requestAccountDeletion('t', jest.fn(async () => res(200, { ok: false })))).toBe(false);
  expect(await requestAccountDeletion('t', jest.fn(async () => res(500, { ok: false })))).toBe(false);
  expect(await requestAccountDeletion('t', jest.fn(async () => { throw new Error('x'); }))).toBe(false);
});
