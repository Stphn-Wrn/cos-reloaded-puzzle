// Textes de la porte qui dépendent des règles jouées : D&D 5e (le chapitre) ou L'Ombre du Seigneur Démon.
// Chaque règle reçoit la fonction de traduction et les options saisies par le MJ.

const KEY = "COSPUZZLE.TowerDoor";

export const RULESET_IDS = ["dnd5e", "sotdl"];

// Le texte saisi par le MJ, ou celui par défaut si l'option est vide.
function chosen(custom, fallback) {
  const value = custom?.trim();
  if (value) {
    return value;
  }
  return fallback;
}

function dnd5e({ t }) {
  return {
    id: "dnd5e",
    schoolLabel: (school) => t(`${KEY}.Schools.${school}`),
    identifyLabel: () => t(`${KEY}.Identify`, { test: t(`${KEY}.Rules.dnd5e.Identify`) }),
    forceLabel: () => t(`${KEY}.Force`, { test: t(`${KEY}.Rules.dnd5e.Force`) }),
    lightningNote: () => t(`${KEY}.GmNotes.lightning`, { effect: t(`${KEY}.Rules.dnd5e.Lightning`) })
  };
}

// Les écoles de la porte deviennent les traditions que les voies de magicien associées apprennent
// (Abjurateur → Protection, Transmuteur → Altération, Destructeur → Destruction…).
function sotdl({ t, options }) {
  return {
    id: "sotdl",
    schoolLabel: (school) => t(`${KEY}.Traditions.${school}`),
    identifyLabel: () => t(`${KEY}.Identify`, { test: chosen(options.identify, t(`${KEY}.Rules.sotdl.Identify`)) }),
    forceLabel: () => t(`${KEY}.Force`, { test: chosen(options.force, t(`${KEY}.Rules.sotdl.Force`)) }),
    lightningNote: () => t(`${KEY}.GmNotes.lightning`, { effect: chosen(options.lightning, t(`${KEY}.Rules.sotdl.Lightning`)) })
  };
}

const RULESETS = { dnd5e, sotdl };

export function createRuleset(id, { t, options }) {
  const build = RULESETS[id];
  if (!build) {
    return dnd5e({ t, options });
  }
  return build({ t, options });
}
