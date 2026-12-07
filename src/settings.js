import { MODULE_ID } from "./constants.js";
import { RULESET_IDS } from "./puzzles/tower-door/rulesets.js";

const RULESET_SETTING = "ruleset";

// Tests et effets que le MJ saisit pour L'Ombre du Seigneur Démon : nom de l'option → réglage.
const SOTDL_OPTIONS = {
  identify: "sotdlIdentify",
  force: "sotdlForce",
  lightning: "sotdlLightning"
};

function settingKey(settingId) {
  return `COSPUZZLE.Settings.${settingId.charAt(0).toUpperCase()}${settingId.slice(1)}`;
}

export function registerSettings(onChange) {
  const choices = Object.fromEntries(RULESET_IDS.map((id) => [id, `COSPUZZLE.Settings.Ruleset.${id}`]));
  game.settings.register(MODULE_ID, RULESET_SETTING, {
    name: "COSPUZZLE.Settings.Ruleset.Name",
    hint: "COSPUZZLE.Settings.Ruleset.Hint",
    scope: "world",
    config: true,
    type: String,
    choices,
    default: "dnd5e",
    onChange
  });

  for (const settingId of Object.values(SOTDL_OPTIONS)) {
    game.settings.register(MODULE_ID, settingId, {
      name: `${settingKey(settingId)}.Name`,
      hint: `${settingKey(settingId)}.Hint`,
      scope: "world",
      config: true,
      type: String,
      default: "",
      onChange
    });
  }
}

// Règles choisies dans les options du module, et tests saisis par le MJ.
export function rulesetSettings() {
  const options = {};
  for (const [option, settingId] of Object.entries(SOTDL_OPTIONS)) {
    options[option] = game.settings.get(MODULE_ID, settingId);
  }
  return { id: game.settings.get(MODULE_ID, RULESET_SETTING), options };
}
