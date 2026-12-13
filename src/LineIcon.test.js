import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LineIcon, { LINE_ICONS } from './LineIcon';

test('jedes Icon rendert ein svg', () => {
  Object.keys(LINE_ICONS).forEach(n => {
    const html = renderToStaticMarkup(<LineIcon name={n} />);
    expect(html.startsWith('<svg')).toBe(true);
    expect(html.length).toBeGreaterThan(100);
  });
});

test('unbekanntes Icon rendert nichts', () => {
  expect(renderToStaticMarkup(<LineIcon name="gibtsnicht" />)).toBe('');
});
