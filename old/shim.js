/* shim.js - lets the old 3D record deck (stage.js, art.js, worlds*.js, three.js: unchanged copies of the old app) run inside All Records v3.
   It only supplies the small helpers the old files expect. */
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hexOf = c => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
function hsv([r, g, b]){ const M = Math.max(r, g, b), d = M - Math.min(r, g, b); let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, M ? d / M : 0, M / 255]; }
function unhsv(h, s, v){ h = ((h % 360) + 360) % 360 / 60; const f = n => { const k = (n + h) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return hexOf([f(5), f(3), f(1)]); }
const PART = ['Intro', 'Verse 1', 'Chorus 1', 'Verse 2', 'Chorus 2', 'Big finish', 'Outro'], LEVEL = [.35, .6, .95, .55, .9, 1, .4];
const partAt = (s, t) => Math.min(6, Math.max(0, Math.floor(t / s.dur * 7)));
const peakMap = new Map();
function peaksOf(s){ if (peakMap.has(s)) return peakMap.get(s); let r = s.t.length * 7919 + Math.round(s.dur); const R = () => (r = r * 16807 % 2147483647) / 2147483647, p = []; for (let i = 0; i < 200; i++){ const x = i / 200; p.push(Math.min(1, LEVEL[Math.floor(x * 7)] * (.5 + .5 * R()) * Math.min(1, x * 30, (1 - x) * 12 + .2))); } peakMap.set(s, p); return p; }
const offOf = (s, w) => 0;
const lookOf = s => ({ w: 'art', p: s.pal || ['#1a1512', '#e8a15a', '#ffd9a8'], size: 1, glow: 1, speed: 1, ring: true });
const artURL = s => art(s), pic = s => art(s), dpic = s => art(s);
/* PL: what the old deck reads. Bridges to the v3 player P (app.js). */
const PL = { M: 0, H: 0, B: 0, vol: .7, fft: new Float32Array(64), get cur(){ return P.cur; }, get playing(){ return P.playing; }, get pos(){ return P.pos; }, get queue(){ return P.queue; } };
