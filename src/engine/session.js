// Applique une action de joueur ou de MJ à l'état d'une énigme. Pur : aucun appel à Foundry.
// Renvoie le nouvel état (avec l'événement à jouer chez tout le monde), ou null si rien ne change.
export function runAction(puzzle, state, action, { isGM, userId, eventId, random }) {
  const handler = puzzle.actions[action?.type];
  if (!handler) {
    return null;
  }
  if (handler.gmOnly && !isGM) {
    return null;
  }
  let current = state;
  if (!current) {
    current = puzzle.initialState();
  }
  const result = handler.run(current, action, { random });
  if (!result) {
    return null;
  }
  let event = null;
  if (result.event) {
    event = { ...result.event, id: eventId, userId };
  }
  return { ...result.state, event };
}
