# Contributing

## Report a problem

Open an issue and say what you did, what you expected and what happened. The game version is under World, Campaign. A save file can help, but it holds your character names and your whole playthrough, so only attach one you are happy to share.

The most useful thing you can test is whether Baldur's Gate 3 loads a save after you add an item, remove an item or move a character. Use a normal save, and keep the original.

## The code

There are no dependencies and no build step.

| Folder | What is in it |
|---|---|
| `src/server.js` | The local server and its API |
| `src/model.js`, `world.js`, `items.js`, `remove.js` | Read a save and write the changes |
| `src/pak.js`, `lsf.js`, `lsmf.js`, `graph.js` | The game's file formats |
| `src/catalog.js`, `describe.js`, `assets.js`, `maps.js` | Names, texts, icons and maps from the installed game |
| `src/ui/` | The page, in plain JavaScript and CSS |
| `tests/` | Tests |

## Tests

```powershell
npm test
```

Tests that need a real save are skipped until you point to one. They write only to temporary files, and they need the game installed:

```powershell
$env:BG3_SAVE = "C:\path\to\save.lsv"
npm test
```

Never commit saves or files from the game.

## Translations

Each language is one file in `src/ui/lang/`, with the English text to the left and the translation to the right. `{0}`, `{1}` and so on are filled in by the app and have to stay, in any order that suits the language. `npm test` checks that nothing is missing.

To add a language, copy one of the files, translate it, and add the language to the list at the top of `src/language.js`.
