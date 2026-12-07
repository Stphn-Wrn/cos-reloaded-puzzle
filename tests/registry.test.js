import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { puzzleIds, puzzleRules } from "../src/puzzles/registry.js";

test("chaque énigme enregistrée a des règles et un titre traduit", () => {
  const fr = JSON.parse(readFileSync(new URL("../lang/fr.json", import.meta.url), "utf8"));

  const missing = puzzleIds().filter((id) => !puzzleRules(id) || !fr.COSPUZZLE.Puzzles[id]);

  assert.deepEqual(missing, []);
});

test("une énigme inconnue n'a pas de règles", () => {
  assert.equal(puzzleRules("inconnue"), null);
});
