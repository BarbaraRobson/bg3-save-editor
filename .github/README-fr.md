# BG3 Save Editor

[English](../README.md) / [Español](README-es.md) / **Français** / [Deutsch](README-de.md) / [Italiano](README-it.md) / [日本語](README-ja.md) / [한국어](README-ko.md) / [简体中文](README-zh-Hans.md) / [繁體中文](README-zh-Hant.md)

Un éditeur de sauvegardes local pour Baldur's Gate 3 sous Windows. Il ouvre vos sauvegardes, montre ce qu'elles contiennent et écrit vos modifications dans une nouvelle sauvegarde. L'application est en anglais.

> **Partiellement vérifié en jeu.** Baldur's Gate 3 a chargé puis réenregistré une sauvegarde dont le nom et l'apparence avaient été modifiés. Les objets ajoutés, les objets supprimés et les personnages déplacés n'ont pas encore été confirmés en jeu. Chaque fichier modifié est relu et vérifié avant d'être conservé. Gardez vos sauvegardes d'origine et essayez une sauvegarde normale avant une sauvegarde Honour Mode.

## Ce qu'il vous faut

- Windows
- [Node.js](https://nodejs.org) 22.15 ou plus récent
- Baldur's Gate 3 installé via Steam

Il n'y a rien d'autre à installer. L'application s'ouvre dans sa propre fenêtre avec Edge ou Chrome, ou dans un onglet de votre navigateur habituel si vous n'avez ni l'un ni l'autre. Elle lit les noms, les icônes et les polices dans votre propre copie du jeu : aucun fichier du jeu n'est donc inclus ici.

## Démarrage

1. Téléchargez le projet (Code, puis Download ZIP) et décompressez-le.
2. Quittez Baldur's Gate 3.
3. Double-cliquez sur `start.cmd`.

Le premier démarrage prend quelques secondes de plus, car l'application lit les noms dans les fichiers du jeu.

## Ce que vous pouvez modifier

| Domaine | Modifiable |
|---|---|
| Personnage | Points de vie, expérience, caractéristiques, ressources, ainsi que certaines compétences, dons, sorts et passifs |
| Personnages personnalisés | Nom, couleurs, cheveux, tête, barbe, tatouage, maquillage, cicatrice et voix |
| Position | Coordonnées, ou déplacement vers un point de passage ou un compagnon de la même région |
| Inventaire | Ajouter la plupart des objets, en supprimer certains, modifier les quantités, échanger objets équipés et transportés |
| Ensembles et apparences | Enregistrer une liste d'objets ou une apparence et l'utiliser dans n'importe quelle sauvegarde |
| Actions rapides | Repos pour tous, même expérience pour tout le groupe, déverrouillage de tous les points de passage |
| Monde | Voir les cartes des régions, déverrouiller des points de passage, révéler des lieux, indicateurs d'histoire, jours écoulés, approbation des compagnons, entrées du journal |

La race, la classe, la sous-classe et la région sont seulement affichées. Le jeu les enregistre à de nombreux endroits qui doivent concorder, et on ne sait pas encore comment tous les modifier sans risque.

Un objet ne peut être supprimé que si rien d'autre dans la sauvegarde n'y fait référence. Les conteneurs, les clés, les objets d'histoire et ceux dont l'histoire ou une région garde la trace doivent rester, et l'application explique pourquoi.

Les indicateurs d'histoire n'exécutent pas les scripts qui les suivent normalement. En modifier un peut donc laisser une quête dans un état que le jeu ne produit jamais.

## S'y retrouver

- `Ctrl+K` trouve les personnages, objets, quêtes, points de passage et écrans de la sauvegarde ouverte.
- `Ctrl+clic` sélectionne plusieurs objets du sac, pour les supprimer ou copier leurs ID.
- Marquez un objet d'une étoile pour le garder sous Items & Search, à côté des derniers ajoutés.
- Appuyez sur `?` pour voir tous les raccourcis et les réglages.

## Vos sauvegardes

- Une sauvegarde normale n'est jamais écrasée. Vos modifications deviennent une nouvelle sauvegarde.
- Honour Mode n'a qu'un seul emplacement : cette sauvegarde est donc remplacée. Une copie de secours est faite avant.
- Une copie de secours est restaurée entièrement ou pas du tout, et la sauvegarde actuelle est d'abord copiée.
- Les copies de secours, exportations, ensembles, apparences, réglages et le cache des noms se trouvent dans `Documents\BG3 Save Editor`.
- L'application n'écoute que sur votre propre ordinateur (127.0.0.1) et n'envoie rien sur Internet.

## Tests

Les tests ont besoin d'une vraie sauvegarde et n'écrivent que dans des fichiers temporaires :

```powershell
$env:BG3_SAVE = "C:\path\to\save.lsv"
$env:BG3_CACHE = "$env:TEMP\bg3-cache"
node --test
```

## Mentions légales

Ceci est un projet de fans non officiel. Il n'est ni affilié à Larian Studios ou à Wizards of the Coast, ni approuvé par eux. Baldur's Gate 3 et son contenu appartiennent à leurs propriétaires.
