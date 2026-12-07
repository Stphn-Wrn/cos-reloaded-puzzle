// Génère assets/chevaliere.svg à partir du tracé de la porte : node tools/build-signet.js
import { writeFileSync } from "node:fs";
import { signetPattern } from "../src/puzzles/tower-door/view.js";

export const SIGNET_SIZE = { cx: 300, cy: 300, orbit: 92, rune: 30 };

export function signetSvg() {
  const { cx, cy, orbit, rune } = SIGNET_SIZE;
  const pattern = signetPattern(cx, cy, orbit, rune);
  const markers = pattern.markers.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="5" fill="#3a3f45"/>`).join("\n    ");
  const ends = pattern.ends.map((end) => `<circle cx="${end.x}" cy="${end.y}" r="24" fill="#c9cfd5" stroke="#3a3f45" stroke-width="2.5"/>
    <path d="${end.rune}" transform="${end.runeTransform}" fill="none" stroke="#2c3035" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`).join("\n    ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#2a2433"/>
      <stop offset="100%" stop-color="#0b0b14"/>
    </radialGradient>
    <radialGradient id="platinum" cx="38%" cy="32%" r="75%">
      <stop offset="0%" stop-color="#f6f8fa"/>
      <stop offset="55%" stop-color="#b6bdc4"/>
      <stop offset="100%" stop-color="#646b73"/>
    </radialGradient>
    <radialGradient id="face" cx="42%" cy="38%" r="70%">
      <stop offset="0%" stop-color="#eef1f3"/>
      <stop offset="100%" stop-color="#9aa2aa"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity="0.7"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <g filter="url(#shadow)">
    <circle cx="${cx}" cy="${cy}" r="168" fill="url(#platinum)" stroke="#565c63" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="142" fill="url(#face)" stroke="#7d848b" stroke-width="3"/>
  </g>
  <g>
    <polyline points="${pattern.polyline}" fill="none" stroke="#f7f9fa" stroke-width="2" stroke-linejoin="round" transform="translate(1.5 1.5)" opacity="0.7"/>
    <polyline points="${pattern.polyline}" fill="none" stroke="#3a3f45" stroke-width="5" stroke-linejoin="round"/>
    ${markers}
    ${ends}
  </g>
</svg>
`;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  writeFileSync(new URL("../assets/chevaliere.svg", import.meta.url), signetSvg());
}
