import { tokens, tokenCss } from './designTokens';

test('Dark-Mode-Tokens entsprechen der Spezifikation', () => {
  expect(tokens.dark.background).toBe('#0B1420');
  expect(tokens.dark.surface).toBe('#111C2A');
  expect(tokens.dark.activeBlue).toBe('#345C85');
  expect(tokens.dark.gold).toBe('#D4AF37');
  expect(tokens.dark.error).toBe('#C94C4C');
});

test('Light-Mode-Tokens entsprechen der Spezifikation', () => {
  expect(tokens.light.background).toBe('#F3F5F7');
  expect(tokens.light.mutedText).toBe('#647184');
  expect(tokens.light.border).toBe('#D5DCE5');
});

test('CSS-Variablen fuer beide Modi vorhanden', () => {
  expect(tokenCss).toContain('--fx-bg:#F3F5F7');
  expect(tokenCss).toContain('body.dark{--fx-bg:#0B1420');
  expect(tokenCss).toContain('prefers-reduced-motion');
});
