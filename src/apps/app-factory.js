import { TowerDoorApp, announceTowerDoor } from "./tower-door-app.js";

// Fenêtre et annonces de chaque énigme, par identifiant (voir puzzles/registry.js pour les règles).
const APPS = {
  "tower-door": { App: TowerDoorApp, announce: announceTowerDoor, icon: "fas fa-dungeon" }
};

export function puzzleApp(puzzleId) {
  return APPS[puzzleId] ?? null;
}

export function openedApp(puzzleId) {
  const entry = puzzleApp(puzzleId);
  if (!entry) {
    return null;
  }
  return foundry.applications.instances.get(entry.App.DEFAULT_OPTIONS.id) ?? null;
}

export function openPuzzle(puzzleId) {
  const opened = openedApp(puzzleId);
  if (opened) {
    opened.render({ force: true });
    opened.bringToFront?.();
    return opened;
  }
  const entry = puzzleApp(puzzleId);
  if (!entry) {
    return null;
  }
  const app = new entry.App();
  app.render({ force: true });
  return app;
}
