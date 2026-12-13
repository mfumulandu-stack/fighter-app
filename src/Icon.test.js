import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Icon, { ICONS } from './Icon';

test('jedes Icon rendert ein svg mit Inhalt', () => {
  Object.keys(ICONS).forEach(n => {
    const html = renderToStaticMarkup(<Icon name={n} />);
    expect(html.startsWith('<svg')).toBe(true);
    expect(html.length).toBeGreaterThan(120);
  });
});

test('unbekanntes Icon rendert nichts', () => {
  expect(renderToStaticMarkup(<Icon name="gibtsnicht" />)).toBe('');
});
