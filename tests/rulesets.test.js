import { test } from "node:test";
import assert from "node:assert/strict";
import { createRuleset } from "../src/puzzles/tower-door/rulesets.js";

// Traduction factice : renvoie la clé, suivie des valeurs insérées.
function fakeT(key, data) {
  if (data) {
    return `${key} ${JSON.stringify(data)}`;
  }
  return key;
}

test("en D&D, les runes portent le nom des écoles de magie", () => {
  const ruleset = createRuleset("dnd5e", { t: fakeT, options: {} });

  assert.equal(ruleset.schoolLabel("evocation"), "COSPUZZLE.TowerDoor.Schools.evocation");
});

test("en SotDL, les runes portent le nom des traditions", () => {
  const ruleset = createRuleset("sotdl", { t: fakeT, options: {} });

  assert.equal(ruleset.schoolLabel("evocation"), "COSPUZZLE.TowerDoor.Traditions.evocation");
});

test("en D&D, les tests sont ceux du chapitre", () => {
  const ruleset = createRuleset("dnd5e", { t: fakeT, options: { identify: "ignoré" } });

  assert.equal(ruleset.identifyLabel(), 'COSPUZZLE.TowerDoor.Identify {"test":"COSPUZZLE.TowerDoor.Rules.dnd5e.Identify"}');
  assert.equal(ruleset.forceLabel(), 'COSPUZZLE.TowerDoor.Force {"test":"COSPUZZLE.TowerDoor.Rules.dnd5e.Force"}');
});

test("en SotDL, les tests saisis par le MJ dans les options remplacent ceux par défaut", () => {
  const options = { identify: "test d'Intelligence avec 1 désavantage", force: "test de Force avec 3 désavantages", lightning: "Test d'Agilité : [[/r 3d6]]" };
  const ruleset = createRuleset("sotdl", { t: fakeT, options });

  assert.equal(ruleset.identifyLabel(), `COSPUZZLE.TowerDoor.Identify {"test":"test d'Intelligence avec 1 désavantage"}`);
  assert.equal(ruleset.forceLabel(), 'COSPUZZLE.TowerDoor.Force {"test":"test de Force avec 3 désavantages"}');
  assert.equal(ruleset.lightningNote(), `COSPUZZLE.TowerDoor.GmNotes.lightning {"effect":"Test d'Agilité : [[/r 3d6]]"}`);
});

test("en SotDL, une option laissée vide reprend le texte par défaut", () => {
  const ruleset = createRuleset("sotdl", { t: fakeT, options: { identify: "   ", force: "" } });

  assert.equal(ruleset.identifyLabel(), 'COSPUZZLE.TowerDoor.Identify {"test":"COSPUZZLE.TowerDoor.Rules.sotdl.Identify"}');
  assert.equal(ruleset.forceLabel(), 'COSPUZZLE.TowerDoor.Force {"test":"COSPUZZLE.TowerDoor.Rules.sotdl.Force"}');
  assert.equal(ruleset.lightningNote(), 'COSPUZZLE.TowerDoor.GmNotes.lightning {"effect":"COSPUZZLE.TowerDoor.Rules.sotdl.Lightning"}');
});

test("des règles inconnues reviennent à D&D", () => {
  const ruleset = createRuleset("inconnu", { t: fakeT, options: {} });

  assert.equal(ruleset.id, "dnd5e");
});
