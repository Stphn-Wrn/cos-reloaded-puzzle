// Ordre des runes autour du sceau, dans le sens inverse des aiguilles d'une montre.
export const SEAL_ORDER = [
  "illusion",
  "abjuration",
  "necromancy",
  "conjuration",
  "divination",
  "enchantment",
  "transmutation",
  "evocation"
];

// Ordre suivi par les lignes croisées de la chevalière, lu depuis l'évocation.
export const SIGNET_PATH = [
  "evocation",
  "divination",
  "illusion",
  "transmutation",
  "conjuration",
  "abjuration",
  "enchantment",
  "necromancy"
];

export const SOLUTIONS = [SIGNET_PATH, [...SIGNET_PATH].reverse()];

// Couleur de chaque école quand son bouton s'illumine, et tracé SVG de sa rune (boîte -20..20).
export const SCHOOLS = {
  illusion: {
    color: "#a35cff",
    rune: "M5 -15 A15 15 0 1 0 5 15 A11 11 0 1 1 5 -15 Z M-4 -4 L-4 4 M-8 0 L0 0"
  },
  abjuration: {
    color: "#ffd23f",
    rune: "M0 -16 L13 -10 L11 5 Q6 12 0 16 Q-6 12 -11 5 L-13 -10 Z M0 -9 L0 9 M-6 -2 L6 -2"
  },
  necromancy: {
    color: "#3f8cff",
    rune: "M-11 2 A11 11 0 1 1 11 2 L7 6 L7 13 L-7 13 L-7 6 Z M-7.5 -3 A2.5 2.5 0 1 0 -2.5 -3 A2.5 2.5 0 1 0 -7.5 -3 M2.5 -3 A2.5 2.5 0 1 0 7.5 -3 A2.5 2.5 0 1 0 2.5 -3 M-2 13 L-2 8 M2 13 L2 8"
  },
  conjuration: {
    color: "#a8743f",
    rune: "M0 0 A3 3 0 1 1 3 -1 A7 7 0 1 1 -6 -5 A11 11 0 1 1 10 -8 A15 15 0 0 1 14 6"
  },
  divination: {
    color: "#dfe7ee",
    rune: "M-16 0 Q0 -14 16 0 Q0 14 -16 0 Z M-5 0 A5 5 0 1 0 5 0 A5 5 0 1 0 -5 0 M0 -16 L0 -11 M-9 -14 L-7 -9 M9 -14 L7 -9"
  },
  enchantment: {
    color: "#ff6fb5",
    rune: "M0 14 L-12 1 A6.5 6.5 0 0 1 0 -9 A6.5 6.5 0 0 1 12 1 Z M0 -15 L0 -9"
  },
  transmutation: {
    color: "#45c46a",
    rune: "M0 -16 L14 11 L-14 11 Z M-5 2 A5 5 0 1 0 5 2 A5 5 0 1 0 -5 2 M-14 -6 L14 -6"
  },
  evocation: {
    color: "#ff3b2f",
    rune: "M0 16 Q-11 12 -10 1 Q-8 -6 -3 -9 Q-4 -2 1 0 Q0 -10 5 -16 Q12 -6 10 4 Q9 13 0 16 Z"
  }
};

export function isSolution(sequence) {
  return SOLUTIONS.some((solution) => solution.every((school, index) => sequence[index] === school));
}
