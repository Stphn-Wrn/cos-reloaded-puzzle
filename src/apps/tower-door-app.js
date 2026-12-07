import { modulePath, t } from "../constants.js";
import { PuzzleStore } from "../engine/store.js";
import { SCHOOLS, SOLUTIONS } from "../puzzles/tower-door/schools.js";
import { DOOR_IMAGE, LINTEL, SEAL, sealButtons } from "../puzzles/tower-door/view.js";
import { createRuleset } from "../puzzles/tower-door/rulesets.js";
import { rulesetSettings } from "../settings.js";
import { SFX } from "./sfx.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const PUZZLE_ID = "tower-door";
const KEY = "COSPUZZLE.TowerDoor";
const PLAYER_WIDTH = 470;
const GM_WIDTH = 800;
export const SIGNET_IMAGE = modulePath("assets/chevaliere.svg");

// Règles choisies dans les options du module : D&D 5e ou L'Ombre du Seigneur Démon.
function currentRuleset() {
  const { id, options } = rulesetSettings();
  return createRuleset(id, { t, options });
}

function userName(userId) {
  const name = game.users.get(userId)?.name;
  if (name) {
    return name;
  }
  return "?";
}

// Texte qui apparaît brièvement sous la porte quand un événement survient.
function captionOf(event) {
  if (event.type === "failed" && event.awakensGargoyles) {
    return t(`${KEY}.Captions.gargoyles`);
  }
  return t(`${KEY}.Captions.${event.type}`, { name: userName(event.userId) });
}

function statusOf(state) {
  if (state.unlocked) {
    return t(`${KEY}.Status.open`);
  }
  if (state.revealed) {
    return t(`${KEY}.Status.buttons`);
  }
  return t(`${KEY}.Status.blank`);
}

function buttonClasses(button, effect) {
  const classes = [];
  if (button.lit) {
    classes.push("is-lit");
  }
  if (effect?.type === "lit" && effect.school === button.school) {
    classes.push("is-just-lit");
  }
  if (effect?.type === "failed") {
    classes.push("is-flickering");
  }
  return classes.join(" ");
}

function displayedState(state, effect) {
  if (effect?.type === "failed") {
    return { ...state, revealed: true, pressed: effect.sequence };
  }
  if (effect?.type === "sink") {
    return { ...state, revealed: true };
  }
  return state;
}

function buttonsGroupClass(effect) {
  if (effect?.type === "emerge") {
    return "is-emerging";
  }
  if (effect?.type === "sink") {
    return "is-sinking";
  }
  return "";
}

function solutionsView(ruleset) {
  return SOLUTIONS.map((solution) => solution.map((school) => ({ label: ruleset.schoolLabel(school), color: SCHOOLS[school].color })));
}

function shareSignet() {
  const popout = new foundry.applications.apps.ImagePopout({ src: SIGNET_IMAGE, window: { title: t(`${KEY}.SignetTitle`) } });
  popout.render({ force: true });
  return popout;
}

export class TowerDoorApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static PUZZLE_ID = PUZZLE_ID;

  static DEFAULT_OPTIONS = {
    id: "cos-reloaded-puzzle-tower-door",
    classes: ["cos-reloaded-puzzle", "crp-tower-door"],
    window: { title: "COSPUZZLE.Puzzles.tower-door", icon: "fas fa-dungeon", resizable: true },
    position: { width: PLAYER_WIDTH, height: "auto" },
    actions: {
      door: TowerDoorApp.#onDoor,
      press: TowerDoorApp.#onPress,
      approach: TowerDoorApp.#onApproach,
      retreat: TowerDoorApp.#onRetreat,
      signet: TowerDoorApp.#onSignet,
      shareSignet: TowerDoorApp.#onShareSignet,
      identify: TowerDoorApp.#onIdentify,
      force: TowerDoorApp.#onForce,
      reset: TowerDoorApp.#onReset,
      broadcast: TowerDoorApp.#onBroadcast,
      playerView: TowerDoorApp.#onPlayerView
    }
  };

  static PARTS = {
    main: { template: modulePath("templates/tower-door.hbs") }
  };

  // Le MJ a son panneau à droite de la porte : fenêtre plus large.
  _initializeApplicationOptions(options) {
    const initialized = super._initializeApplicationOptions(options);
    if (game.user.isGM) {
      initialized.position.width = GM_WIDTH;
    }
    return initialized;
  }

  // Vue joueur : le MJ voit la fenêtre exactement comme un joueur, tout en restant celui qui applique les actions.
  // Le bouton est rangé dans le menu ⋮ de la fenêtre pour ne pas apparaître à l'écran.
  _getHeaderControls() {
    const controls = super._getHeaderControls();
    if (game.user.isGM) {
      controls.push({ icon: "fas fa-user", label: `${KEY}.PlayerView`, action: "playerView" });
    }
    return controls;
  }

  #playerView = false;
  #solutionsOpen = false;
  #lastEventId = PuzzleStore.state(PUZZLE_ID).event?.id ?? null;
  #effect = null;

  async _prepareContext() {
    const state = PuzzleStore.state(PUZZLE_ID);
    const isGM = game.user.isGM && !this.#playerView;
    const ruleset = currentRuleset();
    this.#effect = null;
    if (state.event && state.event.id !== this.#lastEventId) {
      this.#effect = state.event;
    }
    this.#lastEventId = state.event?.id ?? null;

    const effect = this.#effect;
    const shown = displayedState(state, effect);
    const buttons = sealButtons(shown).map((button, index) => ({
      ...button,
      label: ruleset.schoolLabel(button.school),
      classes: buttonClasses(button, effect),
      delay: index * 60
    }));

    let caption = "";
    if (effect && effect.type !== "lit") {
      caption = captionOf(effect);
    }

    return {
      isGM,
      image: modulePath("assets/porte-tour.png"),
      door: DOOR_IMAGE,
      seal: SEAL,
      lintel: LINTEL,
      showButtons: shown.revealed || (state.unlocked && state.pressed.length > 0),
      buttonsClass: buttonsGroupClass(effect),
      buttons,
      showLabels: isGM || state.runesIdentified,
      unlocked: state.unlocked,
      revealed: state.revealed,
      effectType: effect?.type ?? "",
      lightning: effect?.type === "lightning",
      caption,
      status: statusOf(state),
      progress: state.pressed.length,
      failures: state.failures,
      gargoylesAwakened: state.failures > 0,
      runesIdentified: state.runesIdentified,
      broadcasting: PuzzleStore.broadcasting(PUZZLE_ID),
      solutions: solutionsView(ruleset),
      identifyLabel: ruleset.identifyLabel(),
      forceLabel: ruleset.forceLabel(),
      solutionsOpen: this.#solutionsOpen
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    // Le panneau est redessiné à chaque action : on retient si les solutions étaient dépliées.
    this.element.querySelector(".crp-solutions")?.addEventListener("toggle", (event) => {
      this.#solutionsOpen = event.target.open;
    });
    this.#playSound(this.#effect);
  }

  #playSound(effect) {
    if (!effect) {
      return;
    }
    if (effect.type === "lit") {
      SFX.lit(PuzzleStore.state(PUZZLE_ID).pressed.length);
      return;
    }
    if (effect.type === "failed") {
      SFX.failed();
      if (effect.awakensGargoyles) {
        setTimeout(() => SFX.gargoyles(), 900);
      }
      return;
    }
    SFX[effect.type]?.();
  }

  static #onDoor() {
    const state = PuzzleStore.state(PUZZLE_ID);
    if (state.unlocked) {
      return;
    }
    if (state.revealed) {
      PuzzleStore.dispatch(PUZZLE_ID, { type: "touch" });
      return;
    }
    PuzzleStore.dispatch(PUZZLE_ID, { type: "approach" });
  }

  static #onPress(event, target) {
    PuzzleStore.dispatch(PUZZLE_ID, { type: "press", school: target.dataset.school });
  }

  static #onApproach() {
    PuzzleStore.dispatch(PUZZLE_ID, { type: "approach" });
  }

  static #onRetreat() {
    PuzzleStore.dispatch(PUZZLE_ID, { type: "retreat" });
  }

  static #onSignet() {
    shareSignet();
  }

  static #onShareSignet() {
    shareSignet().shareImage();
  }

  static #onIdentify(event, target) {
    PuzzleStore.dispatch(PUZZLE_ID, { type: "identify", value: target.checked });
  }

  static #onForce(event, target) {
    PuzzleStore.dispatch(PUZZLE_ID, { type: "force", success: target.dataset.success === "true" });
  }

  static async #onReset() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: t(`${KEY}.Reset`) },
      content: `<p>${t(`${KEY}.ResetConfirm`)}</p>`
    });
    if (confirmed) {
      PuzzleStore.dispatch(PUZZLE_ID, { type: "reset" });
    }
  }

  static #onPlayerView() {
    this.#playerView = !this.#playerView;
    let width = GM_WIDTH;
    if (this.#playerView) {
      width = PLAYER_WIDTH;
    }
    this.setPosition({ width });
    this.render();
  }

  static #onBroadcast() {
    if (PuzzleStore.broadcasting(PUZZLE_ID)) {
      PuzzleStore.setBroadcast(null);
      return;
    }
    PuzzleStore.setBroadcast(PUZZLE_ID);
  }
}

// Rappels envoyés au MJ seul dans le chat.
export function announceTowerDoor(event) {
  let content = null;
  if (event.type === "failed" && event.awakensGargoyles) {
    content = t(`${KEY}.GmNotes.gargoyles`);
  }
  if (event.type === "lightning") {
    content = currentRuleset().lightningNote();
  }
  if (!content) {
    return;
  }
  ChatMessage.create({
    speaker: { alias: t("COSPUZZLE.Puzzles.tower-door") },
    content,
    whisper: ChatMessage.getWhisperRecipients("GM").map((user) => user.id)
  });
}
