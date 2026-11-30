---
title: "Two game jams in Godot"
date: 2025-10-17
weight: 50
label: game development
stack: [godot, gdscript, fmod]
repo: https://artesia-dev.itch.io/
description: "3ft Under, a 3D sneaking game for the Little Guy Game Jam, and Somnambulist, a horror game with FMOD audio for Scream Jam 2025. Both built in Godot and playable on itch.io."
---
Outside infrastructure I make small games. Both of these were built in Godot 4 inside a game jam's deadline, which is a good way to find out how much of a plan survives contact with a clock.

## 3ft Under

A 3D sneaking game, made for the [Little Guy Game Jam](https://itch.io/jam/little-guy-game-jam) in 2025.

Under the hood: a dialogue system written for the game (dialogue stored as Godot resources, a manager that plays them back), NPCs, keys and doors, and title, pause, game-over and ending screens. The levels are built from Kenney's retro kits, which kept the art budget at zero.

[Play it on itch.io](https://artesia-dev.itch.io/3ftunder).

## Somnambulist

Made for [Scream Jam 2025](https://itch.io/jam/scream-jam-2025). A veteran in his retirement, struggling to keep his mind quiet, over several nights in the same house.

Sound carries most of the horror, so audio runs through FMOD with positional 3D emitters instead of Godot's built-in players. Day and night each have their own dithering shader, and every night started as a graybox level before it got art.

[Play it on itch.io](https://artesia-dev.itch.io/somnambulist).

## What carries over

A jam is a release with a hard deadline and no second chance, so the same habits apply as at work: cut scope early, keep something playable at every point, and ship the version that works over the one that might.

Everything I've made is on [artesia-dev.itch.io](https://artesia-dev.itch.io/).
