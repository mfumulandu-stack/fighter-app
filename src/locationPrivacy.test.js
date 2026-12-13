import { mergeLocations, withCoarseLocations, loadMyLocation } from './locationPrivacy';

const res = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

test('mergeLocations traegt nur passende Koordinaten ein', () => {
  const list = [{ id: 'a' }, { id: 'b', lat: 1, lon: 2 }, { id: 3 }];
  mergeLocations(list, [{ id: 'a', lat: 50.95, lon: 6.95 }, { id: '3', lat: null, lon: 7 }]);
  expect(list).toEqual([{ id: 'a', lat: 50.95, lon: 6.95 }, { id: 'b', lat: 1, lon: 2 }, { id: 3 }]);
});
test('withCoarseLocations nutzt die RPC', async () => {
  const f = jest.fn(async () => res(200, [{ id: 'a', lat: 51, lon: 7 }]));
  const list = await withCoarseLocations([{ id: 'a' }, { id: 'a' }], 'tok', f);
  expect(f).toHaveBeenCalledTimes(1);
  expect(f.mock.calls[0][0]).toContain('/rest/v1/rpc/coarse_locations');
  expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ ids: ['a'] });
  expect(f.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
  expect(list[0]).toEqual({ id: 'a', lat: 51, lon: 7 });
});
test('ohne SQL 18a (404) wird wie bisher direkt gelesen', async () => {
  const f = jest.fn().mockResolvedValueOnce(res(404, {})).mockResolvedValueOnce(res(200, [{ id: 'a', lat: 1, lon: 2 }]));
  const list = await withCoarseLocations([{ id: 'a' }], 't', f);
  expect(f.mock.calls[1][0]).toContain('select=id,lat,lon');
  expect(list[0].lat).toBe(1);
});
test('Fehler und leere Listen brechen nichts', async () => {
  const boom = jest.fn(async () => { throw new Error('x'); });
  const l = [{ id: 'a' }];
  expect(await withCoarseLocations(l, 't', boom)).toBe(l);
  expect(await withCoarseLocations([], 't', boom)).toEqual([]);
  expect(boom).toHaveBeenCalledTimes(1);
});
test('loadMyLocation: RPC, Fallback, nichts', async () => {
  expect(await loadMyLocation('t', 'u', jest.fn(async () => res(200, [{ lat: 1, lon: 2, location_source: 'gps' }])))).toEqual({ lat: 1, lon: 2, location_source: 'gps' });
  const f = jest.fn().mockResolvedValueOnce(res(404, {})).mockResolvedValueOnce(res(200, [{ lat: 3, lon: 4 }]));
  expect(await loadMyLocation('t', 'u', f)).toEqual({ lat: 3, lon: 4 });
  expect(await loadMyLocation('t', 'u', jest.fn(async () => res(200, [])))).toBeNull();
  expect(await loadMyLocation('t', 'u', jest.fn(async () => { throw new Error('x'); }))).toBeNull();
});
