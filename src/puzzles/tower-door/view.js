import { SCHOOLS, SEAL_ORDER, SIGNET_PATH } from "./schools.js";

// Position du sceau sur l'illustration assets/porte-tour.png (774 × 1042).
export const DOOR_IMAGE = { width: 774, height: 1042 };
export const SEAL = { cx: 370, cy: 394, radius: 108, orbit: 72, button: 22 };
export const LINTEL = { x: 400, y: 64 };

// Position 0..7 autour d'un centre, numérotée dans le sens antihoraire depuis le haut.
export function slotPoint(slot, cx, cy, orbit) {
  const angle = (-90 - slot * 45) * (Math.PI / 180);
  return { x: round(cx + orbit * Math.cos(angle)), y: round(cy + orbit * Math.sin(angle)) };
}

function round(value) {
  return Math.round(value * 100) / 100;
}

// Les noms se placent hors du sceau, alignés du côté où se trouve le bouton.
function labelAnchor(x) {
  if (x < SEAL.cx - 5) {
    return "end";
  }
  if (x > SEAL.cx + 5) {
    return "start";
  }
  return "middle";
}

function runeTransform(x, y, size) {
  return `translate(${x} ${y}) scale(${size / 40})`;
}

export function sealButtons(state) {
  return SEAL_ORDER.map((school, index) => {
    const slot = (index + state.rotation) % SEAL_ORDER.length;
    const point = slotPoint(slot, SEAL.cx, SEAL.cy, SEAL.orbit);
    const label = slotPoint(slot, SEAL.cx, SEAL.cy, SEAL.radius + 14);
    const order = state.pressed.indexOf(school);
    return {
      school,
      slot,
      x: point.x,
      y: point.y,
      radius: SEAL.button,
      color: SCHOOLS[school].color,
      rune: SCHOOLS[school].rune,
      runeTransform: runeTransform(point.x, point.y, SEAL.button * 1.25),
      labelX: label.x,
      labelY: label.y + 5,
      labelAnchor: labelAnchor(label.x),
      lit: order >= 0 || state.unlocked,
      order: order + 1
    };
  });
}

// Motif de la chevalière : les lignes relient les positions du sceau dans l'ordre du tracé.
export function signetPattern(cx, cy, orbit, runeSize) {
  const points = SIGNET_PATH.map((school) => slotPoint(SEAL_ORDER.indexOf(school), cx, cy, orbit));
  const first = points[0];
  const last = points[points.length - 1];
  return {
    polyline: points.map((point) => `${point.x},${point.y}`).join(" "),
    markers: points.slice(1, -1),
    ends: [
      { ...first, rune: SCHOOLS.evocation.rune, runeTransform: runeTransform(first.x, first.y, runeSize) },
      { ...last, rune: SCHOOLS.necromancy.rune, runeTransform: runeTransform(last.x, last.y, runeSize) }
    ]
  };
}
