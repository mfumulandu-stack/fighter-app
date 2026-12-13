import { tokenCss } from './designTokens';
// Die zentrale Stilvorlage der App (Schriften, Grundlayout, Animationen,
// Dark-Mode-Regeln).
//
// Bewusst als eigene Datei ausgelagert, damit sie sowohl von App.js als
// auch von eigenstaendigen Ansichten wie AuthScreen eingebunden werden
// kann, ohne dafuer die grosse App.js importieren zu muessen.
//
// Eingebunden wird sie ueberall gleich:  <style>{css}</style>
//
// HINWEIS: Der Inhalt ist unveraendert aus App.js hierher verschoben.

export const css=`${tokenCss}

*{box-sizing:border-box;margin:0;padding:0}
body{background:#F5F6F8;font-family:'Inter',sans-serif}
.rj{font-family:'Barlow Condensed',sans-serif!important;font-weight:700}
.rjlogo{font-family:'Rajdhani',sans-serif!important;font-weight:700}
.fwm{font-family:'Barlow Condensed',sans-serif!important;font-style:italic;font-weight:800;letter-spacing:2px}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.fadeUp{animation:fadeUp 0.4s ease both}
.spin{animation:spin 0.8s linear infinite}
input,select,textarea{outline:none;font-family:'Inter',sans-serif}
input::placeholder,textarea::placeholder{color:#89919D}
body.dark{background:#0B1420!important;color:#fff}
body.dark .dm-bg{background:#0B1420!important}
body.dark .dm-card{background:#101E35!important;border-color:#29394B!important}
body.dark .dm-text{color:#fff!important}
body.dark .dm-sub{color:#89919D!important}
body.dark input,body.dark select,body.dark textarea{background:#111!important;color:#fff!important;border-color:#29394B!important}
body.dark input::placeholder{color:#647184!important}
::-webkit-scrollbar{display:none}
textarea{resize:none}
/* App-Gefuehl */
button,a,[role=button]{touch-action:manipulation}
button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .12s ease,opacity .12s ease}
button:active:not(:disabled){transform:scale(.97)}
img{-webkit-touch-callout:none}
@keyframes tabFade{from{opacity:0}to{opacity:1}}
.tabfade>*{animation:tabFade .22s ease both}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
.skel{background:linear-gradient(90deg,#1c1c1c 25%,#2b2b2b 50%,#1c1c1c 75%);background-size:200% 100%;animation:shimmer 1.4s ease-in-out infinite}
.skel-l{background:linear-gradient(90deg,#ececec 25%,#f6f6f6 50%,#ececec 75%);background-size:200% 100%}
@media (prefers-reduced-motion:reduce){.tabfade>*,.skel{animation:none}button{transition:none}}
`;
