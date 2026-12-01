---
title: "3ft Under and Somnambulist, my game jam games"
date: 2025-10-17
weight: 50
label: game development
stack: [godot, gdscript, fmod]
plates:
  - { src: /img/3ftunder.png, alt: "Three Feet Under title card, dithered in red", caption: "FIG. 04 // 3ft Under" }
  - { src: /img/somnambulist.png, alt: "Somnambulist cover, dithered in red", caption: "FIG. 05 // Somnambulist" }
repo: https://artesia-dev.itch.io/
description: "3ft Under, a 3D sneaking game for the Little Guy Game Jam, and Somnambulist, a horror game with FMOD audio for Scream Jam 2025. Both made in Godot and playable on itch.io."
---
When I'm not doing infrastructure I make small games. These two were both made in Godot 4 for game jams, which means a deadline and a lot of ideas that didn't survive it.

## 3ft Under

A 3D sneaking game for the [Little Guy Game Jam](https://itch.io/jam/little-guy-game-jam) in 2025.

I wrote a small dialogue system for it: the dialogue is stored as Godot resources and a manager plays it back. There are NPCs, keys and doors, and the usual title, pause, game over and ending screens. The levels are built from Kenney's retro kits, so I didn't have to make any of the art myself. Thank you, Kenney.

[Play it on itch.io](https://artesia-dev.itch.io/3ftunder).

## Somnambulist

Made for [Scream Jam 2025](https://itch.io/jam/scream-jam-2025). A retired veteran tries to keep his mind quiet over a few nights in the same house.

Most of the horror is in the sound, so the audio goes through FMOD with 3D emitters instead of Godot's own players. Day and night each get their own dithering shader, and every night started life as a grey box level before it got any art.

[Play it on itch.io](https://artesia-dev.itch.io/somnambulist).

Everything I've made is on [artesia-dev.itch.io](https://artesia-dev.itch.io/).
