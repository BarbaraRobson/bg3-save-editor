# BG3 Save Editor

[Español](.github/README-es.md) / [Français](.github/README-fr.md) / [Deutsch](.github/README-de.md) / [Italiano](.github/README-it.md) / [日本語](.github/README-ja.md) / [한국어](.github/README-ko.md) / [简体中文](.github/README-zh-Hans.md) / [繁體中文](.github/README-zh-Hant.md)

A local save editor for Baldur's Gate 3 on Windows. It opens your saves, shows what is in them and writes your changes to a new save.

> **Partly proven in the game.** One save with a changed name and looks has been loaded and saved again by Baldur's Gate 3. Added items, removed items and moved characters have not been confirmed in the game yet. Every edited file is read back and checked before it is kept. Keep your original saves, and try a normal save before an Honour Mode one.

## What you need

- Windows
- [Node.js](https://nodejs.org) 22.15 or later
- Baldur's Gate 3 installed through Steam

There is nothing else to install. The app opens in its own window in Edge or Chrome, or as a tab in your usual browser if you have neither. The app reads names, icons and fonts from your own copy of the game, so no game files are included here.

## Start

1. Download the project (Code, then Download ZIP) and unpack it.
2. Quit Baldur's Gate 3.
3. Double-click `start.cmd`.

The first start takes a few seconds longer, because the app reads the names from the game files.

## What you can change

| Area | Editable |
|---|---|
| Character | Hit points, XP, ability scores, resources, some skills, feats, spells and passives |
| Custom characters | Name, colours, hair, head, beard, tattoo, makeup, scar and voice |
| Position | Coordinates, or a move to a waypoint or companion in the same region |
| Inventory | Add most items, remove some, change stack sizes, swap worn and carried items |
| Item sets and looks | Save a list of items or a look, and use it in any save |
| Quick actions | Rest everyone, give the party the same experience, unlock all waypoints |
| World | See the region maps, unlock waypoints, reveal places, story flags, days passed, companion approval, journal entries |

Race, class, subclass and region are only shown. The game stores them in many places that have to agree, and it is not yet known how to change them all safely.

An item can only be removed when nothing else in the save refers to it. Containers, keys, story items and items the story or a region remembers have to stay, and the app says why.

Story flags do not run the scripts that normally follow them, so changing one can leave a quest in a state the game never makes.

## Finding your way

- `Ctrl+K` finds characters, items, quests, waypoints and screens in the open save.
- `Ctrl+click` chooses several items in the bag, to remove them or copy their IDs.
- Star an item to keep it under Items & Search, next to the ones you added last.
- Press `?` for all shortcuts and the settings.

## Your saves

- A normal save is never overwritten. Your changes become a new save.
- Honour Mode has a single slot, so that save is replaced. A backup is made first.
- Restoring a backup happens fully or not at all, and the current save is backed up first.
- Backups, exports, item sets, looks, settings and the name cache are in `Documents\BG3 Save Editor`.
- The app only listens on your own computer (127.0.0.1) and sends nothing to the internet.

## Tests

The tests need a real save and write only to temporary files:

```powershell
$env:BG3_SAVE = "C:\path\to\save.lsv"
$env:BG3_CACHE = "$env:TEMP\bg3-cache"
node --test
```

## Legal

This is an unofficial fan project. It is not affiliated with or endorsed by Larian Studios or Wizards of the Coast. Baldur's Gate 3 and its content belong to their owners.
