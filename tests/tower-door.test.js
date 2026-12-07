import { test } from "node:test";
import assert from "node:assert/strict";
import { TOWER_DOOR } from "../src/puzzles/tower-door/rules.js";
import { sealButtons } from "../src/puzzles/tower-door/view.js";

function play(state, actions, random = () => 0) {
  let current = state;
  let last = null;
  for (const action of actions) {
    const result = TOWER_DOOR.actions[action.type].run(current, action, { random });
    if (result) {
      current = result.state;
      last = result.event;
    }
  }
  return { state: current, event: last };
}

function presses(schools) {
  return schools.map((school) => ({ type: "press", school }));
}

test("la porte s'ouvre avec le tracé de la chevalière depuis l'évocation", () => {
  const sequence = ["evocation", "divination", "illusion", "transmutation", "conjuration", "abjuration", "enchantment", "necromancy"];

  const { state, event } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(sequence)]);

  assert.equal(state.unlocked, true);
  assert.equal(event.type, "unlocked");
});

test("la porte s'ouvre aussi avec le tracé inverse depuis la nécromancie", () => {
  const sequence = ["necromancy", "enchantment", "abjuration", "conjuration", "transmutation", "illusion", "divination", "evocation"];

  const { state } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(sequence)]);

  assert.equal(state.unlocked, true);
});

test("les boutons n'existent pas tant que personne ne s'est approché", () => {
  const result = TOWER_DOOR.actions.press.run(TOWER_DOOR.initialState(), { school: "illusion" }, { random: () => 0 });

  assert.equal(result, null);
});

test("un bouton déjà allumé ne compte pas une seconde fois", () => {
  const { state } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(["illusion", "illusion"])]);

  assert.deepEqual(state.pressed, ["illusion"]);
});

test("rien n'est jugé avant le huitième symbole différent", () => {
  const { state, event } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(["illusion", "abjuration"])]);

  assert.deepEqual(state.pressed, ["illusion", "abjuration"]);
  assert.deepEqual(event, { type: "lit", school: "abjuration" });
});

test("un mauvais ordre éteint tout et réveille les gargouilles la première fois seulement", () => {
  const wrong = ["illusion", "abjuration", "necromancy", "conjuration", "divination", "enchantment", "transmutation", "evocation"];

  const first = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(wrong)]);
  const second = play(first.state, presses(wrong));

  assert.deepEqual(first.event, { type: "failed", sequence: wrong, awakensGargoyles: true });
  assert.equal(second.event.awakensGargoyles, false);
  assert.deepEqual(second.state.pressed, []);
  assert.equal(second.state.failures, 2);
});

test("s'éloigner fait disparaître les boutons et éteint ceux qui étaient allumés", () => {
  const { state } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, ...presses(["illusion"]), { type: "retreat" }]);

  assert.equal(state.revealed, false);
  assert.deepEqual(state.pressed, []);
});

test("les boutons réapparaissent ailleurs à chaque approche, sans changer d'ordre", () => {
  const { state } = play(TOWER_DOOR.initialState(), [{ type: "approach" }], () => 0.3);

  const buttons = sealButtons(state);

  assert.equal(state.rotation, 2);
  assert.equal(buttons.find((button) => button.school === "illusion").slot, 2);
  assert.equal(buttons.find((button) => button.school === "abjuration").slot, 3);
  assert.equal(buttons.find((button) => button.school === "evocation").slot, 1);
});

test("toucher la porte verrouillée ailleurs que sur les boutons donne une décharge", () => {
  const { event } = play(TOWER_DOOR.initialState(), [{ type: "approach" }, { type: "touch" }]);

  assert.deepEqual(event, { type: "shock" });
});

test("enfoncer la porte : l'échec déclenche l'éclair, la réussite l'ouvre", () => {
  const failed = play(TOWER_DOOR.initialState(), [{ type: "force", success: false }]);
  const forced = play(TOWER_DOOR.initialState(), [{ type: "force", success: true }]);

  assert.deepEqual(failed.event, { type: "lightning" });
  assert.equal(failed.state.unlocked, false);
  assert.equal(forced.state.unlocked, true);
});

test("seules les actions de MJ sont réservées au MJ", () => {
  const gmOnly = Object.entries(TOWER_DOOR.actions)
    .filter(([, action]) => action.gmOnly)
    .map(([type]) => type)
    .sort();

  assert.deepEqual(gmOnly, ["force", "identify", "reset"]);
});
