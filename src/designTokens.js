// FIGHTER 2.0 – Original Roadwork: zentrale Design-Tokens.
// Bestehende Screens nutzen dieselben Werte direkt; neue Komponenten sollen
// die CSS-Variablen (var(--fx-...)) verwenden. Dark Mode ist die primaere Referenz.
export const tokens = {
  dark: {
    deepNavy: '#101E35', midnight: '#080F19', background: '#0B1420', surface: '#111C2A',
    elevated: '#182637', steelBlue: '#253B59', activeBlue: '#345C85', heatherGrey: '#89919D',
    offWhite: '#F5F6F8', gold: '#D4AF37', border: '#29394B', success: '#36966B', error: '#C94C4C',
  },
  light: {
    background: '#F3F5F7', surface: '#FFFFFF', secondarySurface: '#E8EDF2', primary: '#101E35',
    secondary: '#253B59', text: '#101E35', mutedText: '#647184', border: '#D5DCE5', gold: '#A8872E',
  },
  radius: { card: 14, button: 10, chip: 20 },
  space: { base: 4, page: 16, card: 10 },
  motion: { fast: '120ms', normal: '180ms', slow: '220ms' },
};

export const tokenCss = `
:root{--fx-bg:${tokens.light.background};--fx-surface:${tokens.light.surface};--fx-surface-2:${tokens.light.secondarySurface};--fx-text:${tokens.light.text};--fx-muted:${tokens.light.mutedText};--fx-border:${tokens.light.border};--fx-primary:${tokens.light.primary};--fx-secondary:${tokens.light.secondary};--fx-active:${tokens.dark.activeBlue};--fx-gold:${tokens.light.gold};--fx-success:${tokens.dark.success};--fx-error:${tokens.dark.error};--fx-radius-card:14px;--fx-radius-btn:10px;--fx-page:16px;--fx-t:180ms}
body.dark{--fx-bg:${tokens.dark.background};--fx-surface:${tokens.dark.surface};--fx-surface-2:${tokens.dark.elevated};--fx-text:${tokens.dark.offWhite};--fx-muted:${tokens.dark.heatherGrey};--fx-border:${tokens.dark.border};--fx-primary:${tokens.dark.steelBlue};--fx-secondary:${tokens.dark.deepNavy};--fx-active:${tokens.dark.activeBlue};--fx-gold:${tokens.dark.gold}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;transition-duration:0.01ms!important}}
`;
