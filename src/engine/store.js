import { MODULE_ID, SESSION_SETTING, SOCKET_CHANNEL, t } from "../constants.js";
import { puzzleRules } from "../puzzles/registry.js";
import { runAction } from "./session.js";

const EMPTY_SESSION = { broadcast: null, states: {} };
const announcers = new Map();

// État partagé de toutes les énigmes, rangé dans un réglage de monde.
// Seul le MJ actif l'écrit : les joueurs lui envoient leurs actions par le socket.
export class PuzzleStore {
  static session() {
    return { ...EMPTY_SESSION, ...game.settings.get(MODULE_ID, SESSION_SETTING) };
  }

  static state(puzzleId) {
    const saved = this.session().states[puzzleId];
    if (saved) {
      return saved;
    }
    return puzzleRules(puzzleId).initialState();
  }

  static broadcasting(puzzleId) {
    return this.session().broadcast === puzzleId;
  }

  // Annonce dans le chat (au MJ seul, ou à tous) des événements marquants d'une énigme.
  static registerAnnouncer(puzzleId, announce) {
    announcers.set(puzzleId, announce);
  }

  static dispatch(puzzleId, action) {
    const gm = game.users.activeGM;
    if (!gm) {
      ui.notifications.warn(t("COSPUZZLE.Errors.NoGM"));
      return;
    }
    if (gm.isSelf) {
      this.apply(game.user.id, puzzleId, action);
      return;
    }
    game.socket.emit(SOCKET_CHANNEL, { type: "action", userId: game.user.id, puzzleId, action });
  }

  // Exécuté uniquement chez le MJ actif.
  static async apply(userId, puzzleId, action) {
    const rules = puzzleRules(puzzleId);
    if (!rules) {
      return;
    }
    const user = game.users.get(userId);
    const next = runAction(rules, this.state(puzzleId), action, {
      isGM: Boolean(user?.isGM),
      userId,
      eventId: foundry.utils.randomID(),
      random: Math.random
    });
    if (!next) {
      return;
    }
    const session = this.session();
    await game.settings.set(MODULE_ID, SESSION_SETTING, { ...session, states: { ...session.states, [puzzleId]: next } });
    if (next.event) {
      announcers.get(puzzleId)?.(next.event, user);
    }
  }

  static async setBroadcast(puzzleId) {
    if (!game.user.isGM) {
      return;
    }
    await game.settings.set(MODULE_ID, SESSION_SETTING, { ...this.session(), broadcast: puzzleId });
  }
}

export function registerSocket() {
  game.socket.on(SOCKET_CHANNEL, (message) => {
    if (message?.type !== "action" || !game.users.activeGM?.isSelf) {
      return;
    }
    PuzzleStore.apply(message.userId, message.puzzleId, message.action);
  });
}
