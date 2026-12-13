import {gymDestination,mapsSearchUrl,mapsRouteUrl,ratingDistribution} from './gymDetailHelpers';
test('Koordinaten gewinnen vor Adresse',()=>{expect(gymDestination({lat:51.2,lon:6.7,street:'X 1',city:'D'})).toBe('51.2,6.7');});
test('ungueltige Koordinaten fallen auf Adresse zurueck',()=>{expect(gymDestination({lat:999,lon:6,name:'G',street:'Weg 1',zip:'40210',city:'Düsseldorf'})).toBe('G, Weg 1, 40210 Düsseldorf');expect(gymDestination({lat:0,lon:0,street:'A 1',city:'B'})).toBe('A 1, B');});
test('ohne Adresse und Koordinaten leer',()=>{expect(gymDestination({name:'G',city:'D'})).toBe('');expect(gymDestination(null)).toBe('');expect(mapsSearchUrl('')).toBe('');expect(mapsRouteUrl('')).toBe('');});
test('URLs sind kodiert',()=>{expect(mapsRouteUrl('A 1, Köln')).toBe('https://www.google.com/maps/dir/?api=1&destination=A%201%2C%20K%C3%B6ln');expect(mapsSearchUrl('1,2')).toContain('query=1%2C2');});
test('Verteilung zaehlt nur 1..5',()=>{expect(ratingDistribution([{stars:5},{stars:5},{stars:1},{stars:0},{stars:7},{stars:null},{}])).toEqual([1,0,0,0,2]);expect(ratingDistribution(null)).toEqual([0,0,0,0,0]);});
