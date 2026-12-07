# Énigmes interactives

🇬🇧 [English version](README.md)

Module Foundry VTT pour jouer des **énigmes à plusieurs, en direct** : le MJ montre l'énigme, les joueurs manipulent eux-mêmes le mécanisme, et chaque geste se voit chez toute la table en même temps. Fonctionne avec n'importe quel système de jeu.

## Énigmes disponibles

### La porte de la tour (Curse of Strahd: Reloaded, chapitre 11, zone V2)

Une porte de fer sans poignée ni gonds, un grand sceau rouge vierge, et le mot *Khazan* gravé dans le linteau.

- **Les boutons émergent à l'approche** — *S'approcher* (ou un clic sur la porte) fait sortir huit boutons runiques du sceau ; *S'éloigner* les fait disparaître et éteint ceux qui étaient allumés. À chaque approche, les boutons tournent autour du sceau, mais leur ordre reste toujours le même.
- **Chaque bouton s'illumine de la couleur de son école** — évocation (rouge), divination (argent), illusion (violet), transmutation (vert), invocation (brun), abjuration (jaune), enchantement (rose), nécromancie (bleu), avec un son.
- **Le verdict tombe au huitième symbole** — Dans le bon ordre, le sceau s'embrase et la porte s'ouvre. Sinon, les lumières vacillent puis s'éteignent ; la première fois, les gargouilles du toit se réveillent et le MJ reçoit un rappel dans le chat.
- **Décharge électrique** — Un joueur qui clique sur la porte ailleurs que sur un bouton reçoit une décharge, vue par tout le monde.
- **La chevalière de platine** — Seul le MJ y a accès : *Chevalière* la lui affiche, *Montrer la chevalière* la montre à toute la table. Son motif de lignes croisées est le même tracé que celui de la porte.
- **Panneau du MJ** — Les deux solutions, le nombre de boutons allumés et de séquences ratées, l'état des gargouilles ; *Runes identifiées* affiche le nom des écoles aux joueurs (Arcanes DD 10) ; *Enfoncer (Force DD 25)* : *Réussi* ouvre la porte, *Raté* déclenche l'éclair (rappel du jet de sauvegarde et des dégâts dans le chat) ; *Réinitialiser* remet tout à zéro.

## Utilisation

1. L'icône **pièce de puzzle** de la barre d'outils de gauche donne accès aux énigmes. Elle n'apparaît que pour le MJ.
2. **Montrer aux joueurs** ouvre l'énigme chez eux ; **Arrêter de montrer** la referme.
3. Les joueurs cliquent eux-mêmes : leurs actions sont transmises au MJ, qui doit être connecté.
4. Depuis une macro : `game.modules.get("cos-reloaded-puzzle").api.open("tower-door")`.
5. Dans les options du module, **Règles** choisit entre *Donjons & Dragons 5e* (par défaut, les valeurs du chapitre) et *L'Ombre du Seigneur Démon*. En SotDL, les runes portent le nom des traditions (Protection, Altération, Destruction…), et le MJ saisit dans les options les tests pour identifier les runes et enfoncer la porte, ainsi que l'effet de l'éclair.

## Ajouter une énigme

- Ses règles, pures et testées, dans `src/puzzles/<id>/` : un état initial et des actions qui renvoient `{ state, event }` (voir `tower-door/rules.js`), à déclarer dans `src/puzzles/registry.js`.
- Sa fenêtre dans `src/apps/`, déclarée dans `src/apps/app-factory.js`.
- Ses textes dans `lang/fr.json` et `lang/en.json`.

## Développement

- `npm test` lance les tests.
- `node tools/build-signet.js` régénère `assets/chevaliere.svg` si le tracé de la porte change (un test le vérifie).
