---
title: "About"
description: "Who runs this site, what they work on, and how to reach them."
---
I'm a DevOps engineer at a managed service provider. Most days that means automation for clients who need their infrastructure to keep working without anyone looking at it, which is the same thing I want from my own machines. Those machines have run Linux for close to thirteen years.

## The homelab

I've hosted a homelab for more than eight years. It started as my own server rack and is now six Lenovo M720q machines in two Proxmox clusters at two locations, with backups on site, off site and at a friend's place. It's defined in one repository and changes only through pull requests: [the full write-up](/work/homelab/).

My own desktop and laptops are one NixOS flake, [celestial](/work/celestial/).

## What I care about

Declarative over procedural. If a machine's state isn't written down in a repository, it doesn't exist, and the next reinstall will prove it. I would rather spend a week making something reproducible than an afternoon doing it by hand twice.

Failing loudly. A job that goes green while quietly skipping half its work is worse than one that goes red. Most of what I write ends with a check that tells you *why* it failed, not only that it did.

Small surfaces. A service that only answers on a private network can't be attacked from the public one. Where I can, things live behind Tailscale or a self-hosted tunnel rather than an open port.

## Outside work

I make small games in Godot, so far for two game jams: [3ft Under and Somnambulist](/work/game-jams/), both on [itch.io](https://artesia-dev.itch.io/).

I run Pathfinder 2E and Starfinder 2E games, and keep the house rules on this site so the table has one place to look.

## Elsewhere

Code lives on [GitHub](https://github.com/68656c6c), games on [itch.io](https://artesia-dev.itch.io/). The blog has an [RSS feed](/index.xml).
