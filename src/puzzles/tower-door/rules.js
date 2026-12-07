import { SEAL_ORDER, isSolution } from "./schools.js";

// Porte de la tour de Khazan (Curse of Strahd: Reloaded, chapitre 11, zone V2).
// Chaque action reçoit l'état courant et renvoie { state, event }, ou null si elle n'a aucun effet.

function initialState() {
  return {
    revealed: false,
    rotation: 0,
    pressed: [],
    unlocked: false,
    failures: 0,
    runesIdentified: false,
    event: null
  };
}

function approach(state, action, { random }) {
  if (state.revealed || state.unlocked) {
    return null;
  }
  const rotation = Math.floor(random() * SEAL_ORDER.length);
  return { state: { ...state, revealed: true, rotation }, event: { type: "emerge" } };
}

function retreat(state) {
  if (!state.revealed) {
    return null;
  }
  return { state: { ...state, revealed: false, pressed: [] }, event: { type: "sink" } };
}

function press(state, action) {
  const school = action.school;
  if (!state.revealed || state.unlocked || !SEAL_ORDER.includes(school) || state.pressed.includes(school)) {
    return null;
  }
  const pressed = [...state.pressed, school];
  if (pressed.length < SEAL_ORDER.length) {
    return { state: { ...state, pressed }, event: { type: "lit", school } };
  }
  if (isSolution(pressed)) {
    return { state: { ...state, pressed, unlocked: true }, event: { type: "unlocked" } };
  }
  const awakensGargoyles = state.failures === 0;
  return {
    state: { ...state, pressed: [], failures: state.failures + 1 },
    event: { type: "failed", sequence: pressed, awakensGargoyles }
  };
}

function touch(state) {
  if (state.unlocked) {
    return null;
  }
  return { state, event: { type: "shock" } };
}

function force(state, action) {
  if (state.unlocked) {
    return null;
  }
  if (action.success) {
    return { state: { ...state, unlocked: true, revealed: false, pressed: [] }, event: { type: "forced" } };
  }
  return { state, event: { type: "lightning" } };
}

function identify(state, action) {
  return { state: { ...state, runesIdentified: Boolean(action.value) }, event: null };
}

function reset() {
  return { state: initialState(), event: null };
}

export const TOWER_DOOR = {
  id: "tower-door",
  initialState,
  actions: {
    approach: { run: approach },
    retreat: { run: retreat },
    press: { run: press },
    touch: { run: touch },
    force: { gmOnly: true, run: force },
    identify: { gmOnly: true, run: identify },
    reset: { gmOnly: true, run: reset }
  }
};
