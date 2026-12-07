# Interactive Puzzles

🇫🇷 [Version française](README.fr.md)

Foundry VTT module for **live, shared puzzles**: the GM shows the puzzle, the players handle the mechanism themselves, and every move is seen by the whole table at once. Works with any game system.

## Available puzzles

### The Tower Door (Curse of Strahd: Reloaded, chapter 11, area V2)

An iron door with no handle or hinges, a large blank red seal, and the word *Khazan* carved into the lintel.

- **Buttons rise as you approach** — *Approach* (or clicking the door) makes eight rune buttons rise from the seal; *Step back* sinks them and clears any lit ones. They turn around the seal each time, always in the same order.
- **Each button glows with its school's colour** — evocation (red), divination (silver), illusion (purple), transmutation (green), conjuration (brown), abjuration (yellow), enchantment (pink), necromancy (blue), with a sound.
- **Judged on the eighth symbol** — In the right order, the seal blazes and the door opens. Otherwise the lights flicker and go out; the first time, the rooftop gargoyles awaken and the GM gets a reminder in the chat.
- **Electric shock** — A player clicking the door anywhere but a button gets a shock, seen by everyone.
- **The platinum signet ring** — Only the GM has it: *Signet ring* shows it to them, *Show the signet ring* shows it to the whole table. Its crossed-line pattern is drawn from the door's own layout.
- **GM panel** — Both solutions, lit buttons, failed sequences, gargoyle state; *Runes identified* shows the school names to the players (Arcana DC 10); *Break it down (Strength DC 25)*: *Success* opens the door, *Failure* fires the lightning (save and damage reminder in the chat); *Reset* starts over.

## Usage

1. The **puzzle piece** icon in the left toolbar opens the puzzles. Only the GM sees it.
2. **Show to players** opens the puzzle for them; **Stop showing** closes it.
3. Players click for themselves: their actions are sent to the GM, who must be connected.
4. From a macro: `game.modules.get("cos-reloaded-puzzle").api.open("tower-door")`.
5. In the module settings, **Rules** switches between *Dungeons & Dragons 5e* (default, the chapter's values) and *Shadow of the Demon Lord*. In SotDL, the runes bear the tradition names (Protection, Alteration, Destruction…), and the GM enters in the settings the rolls to identify the runes and break the door down, and the lightning's effect.

## Development

- `npm test` runs the tests.
- `node tools/build-signet.js` rebuilds `assets/chevaliere.svg` if the door layout changes (a test checks it).
