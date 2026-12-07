import { MODULE_ID, SESSION_SETTING, t } from "./constants.js";
import { PuzzleStore, registerSocket } from "./engine/store.js";
import { puzzleIds } from "./puzzles/registry.js";
import { openPuzzle, openedApp, puzzleApp } from "./apps/app-factory.js";
import { registerSettings } from "./settings.js";

// Les joueurs voient l'énigme diffusée par le MJ s'ouvrir et se fermer d'elle-même.
function onSessionChanged(session) {
  for (const puzzleId of puzzleIds()) {
    const opened = openedApp(puzzleId);
    const shown = session?.broadcast === puzzleId;
    if (!game.user.isGM && shown && !opened) {
      openPuzzle(puzzleId);
      continue;
    }
    if (!game.user.isGM && !shown && opened) {
      opened.close();
      continue;
    }
    opened?.render();
  }
}

// Changer de règles dans les options met à jour les énigmes ouvertes.
function renderOpenedPuzzles() {
  for (const puzzleId of puzzleIds()) {
    openedApp(puzzleId)?.render();
  }
}

function backToTokenControls() {
  setTimeout(() => ui.controls.activate({ control: "tokens" }), 0);
}

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, SESSION_SETTING, {
    scope: "world",
    config: false,
    type: Object,
    default: { broadcast: null, states: {} },
    onChange: onSessionChanged
  });
  registerSettings(renderOpenedPuzzles);

  for (const puzzleId of puzzleIds()) {
    PuzzleStore.registerAnnouncer(puzzleId, puzzleApp(puzzleId).announce);
  }

  game.modules.get(MODULE_ID).api = { open: openPuzzle, puzzles: puzzleIds };
});

Hooks.once("ready", () => {
  registerSocket();
  const broadcast = PuzzleStore.session().broadcast;
  if (!game.user.isGM && broadcast) {
    openPuzzle(broadcast);
  }
});

Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user.isGM) {
    return;
  }
  const tools = {};
  puzzleIds().forEach((puzzleId, index) => {
    tools[puzzleId] = {
      name: puzzleId,
      title: t(`COSPUZZLE.Puzzles.${puzzleId}`),
      icon: puzzleApp(puzzleId).icon,
      order: index,
      button: true,
      onChange: (event, active) => {
        if (active) {
          openPuzzle(puzzleId);
          backToTokenControls();
        }
      }
    };
  });
  controls.cosPuzzle = {
    name: "cosPuzzle",
    title: t("COSPUZZLE.Title"),
    icon: "fas fa-puzzle-piece",
    order: 120,
    tools,
    activeTool: puzzleIds()[0]
  };
});
