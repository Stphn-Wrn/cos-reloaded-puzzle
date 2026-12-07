import { test } from "node:test";
import assert from "node:assert/strict";
import { runAction } from "../src/engine/session.js";

function counterPuzzle() {
  return {
    id: "counter",
    initialState: () => ({ count: 0, event: null }),
    actions: {
      add: { run: (state) => ({ state: { ...state, count: state.count + 1 }, event: { type: "added" } }) },
      noop: { run: () => null },
      wipe: { gmOnly: true, run: (state) => ({ state: { ...state, count: 0 }, event: null }) }
    }
  };
}

test("une action valide renvoie le nouvel état, avec un événement identifié et son auteur", () => {
  const result = runAction(counterPuzzle(), { count: 0 }, { type: "add" }, { isGM: false, userId: "u1", eventId: "e1", random: Math.random });

  assert.deepEqual(result, { count: 1, event: { type: "added", id: "e1", userId: "u1" } });
});

test("une action réservée au MJ est refusée aux joueurs", () => {
  const result = runAction(counterPuzzle(), { count: 3 }, { type: "wipe" }, { isGM: false, userId: "u1", eventId: "e1", random: Math.random });

  assert.equal(result, null);
});

test("le MJ peut lancer une action réservée", () => {
  const result = runAction(counterPuzzle(), { count: 3 }, { type: "wipe" }, { isGM: true, userId: "gm", eventId: "e1", random: Math.random });

  assert.equal(result.count, 0);
});

test("une action inconnue ou sans effet ne change rien", () => {
  const unknown = runAction(counterPuzzle(), { count: 3 }, { type: "explode" }, { isGM: true, userId: "gm", eventId: "e1", random: Math.random });
  const noop = runAction(counterPuzzle(), { count: 3 }, { type: "noop" }, { isGM: true, userId: "gm", eventId: "e1", random: Math.random });

  assert.equal(unknown, null);
  assert.equal(noop, null);
});

test("sans état enregistré, l'énigme part de son état initial", () => {
  const result = runAction(counterPuzzle(), undefined, { type: "add" }, { isGM: false, userId: "u1", eventId: "e1", random: Math.random });

  assert.equal(result.count, 1);
});
