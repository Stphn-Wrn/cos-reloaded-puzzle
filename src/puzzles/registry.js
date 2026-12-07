import { TOWER_DOOR } from "./tower-door/rules.js";

// Toutes les énigmes du module. Pour en ajouter une : ses règles ici, sa fenêtre dans apps/app-factory.js.
const PUZZLES = new Map([[TOWER_DOOR.id, TOWER_DOOR]]);

export function puzzleRules(puzzleId) {
  return PUZZLES.get(puzzleId) ?? null;
}

export function puzzleIds() {
  return [...PUZZLES.keys()];
}
