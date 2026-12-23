---
share: true
category: work
title: "How my NixOS machines upgrade themselves"
date: 2026-11-29
slug: following-main
weight: 30
label: nixos / systemd
stack: [nix, systemd, bash]
source: https://github.com/68656c6c/celestial/blob/main/diy-modules/host_upgrade.nix
toc: true
description: "How my machines keep themselves up to date by following main, and why they only ever download what CI already built."
---
```mermaid
block-beta
  %% caption: FIG. 03 // one run of the upgrade unit
  columns 6
  s1["1 where is main?"] s2["2 which system?"] s3["3 already on it?"] s4["4 made by hand?"] s5["5 download it"] s6["6 next boot"]
  space:6
  space:2 x3["stop"] x4["leave it, notify"] x5["try later"] space
  s1 --> s2
  s2 --> s3
  s3 --> s4
  s4 --> s5
  s5 --> s6
  s3 -- "yes" --> x3
  s4 -- "yes" --> x4
  s5 -- "not built yet" --> x5
  class s5 hot
  classDef hot stroke:#e0413f
```

This is the part of [celestial](/work/celestial/) I notice least, which is exactly the point. Twice a day every machine checks main, downloads the system CI built for it and makes that the default for the next boot. Nothing gets compiled, there's no central box SSHing into things, and there's no deploy tool. It's one module, `diy-modules/host_upgrade.nix`, switched on with `host.upgrade.enable`.

## Why each machine pulls

A deploy tool that pushes needs the machine to be on when you deploy. Two of mine are laptops that can sleep for days, so pushing to them would mostly mean retrying. When each machine pulls for itself, a laptop that's been off for a week just catches up the next time it boots, and I don't have to think about it.

## What a run does

1. It asks GitHub where main is. `git ls-remote` gives back one commit hash, and if nothing's new, the run ends there.
2. It works out which system that commit means for this host. `nix eval` on `nixosConfigurations.<host>...toplevel.outPath` at that revision gives a store path. That's cached per commit, so it only evaluates once per push.
3. If the machine is already on that system, it stops.
4. It checks the running system was installed by this unit. If it wasn't, it leaves it alone (more on that below).
5. It downloads with `nix-store --realise` on the store path, not the derivation. A store path can only be downloaded, never built, so if CI hasn't pushed it yet there's nothing to fetch and nothing gets compiled.
6. It runs `nixos-rebuild boot --store-path`, which makes the new system the default for the next boot.

Step 5 is what makes all of this work. When the cache doesn't have something yet, the machine just tries again later instead of spending an hour building it.

## Why a download failed

When the download fails I want to know why without having to guess, so the unit asks the cache for the system's `.narinfo` and looks at the status code:

| Answer | Meaning | What happens |
|---|---|---|
| 404 | CI hasn't built this commit yet | stop quietly; notify if it's still missing after 20 hours |
| 200 | it's there but the download failed | stop, report it |
| anything else | the cache isn't reachable | stop, ask whether Pangolin is connected |

The 20 hours count from the first time it was missing, not from the newest commit. So if CI is broken and I keep pushing every day, I still get the warning instead of the clock starting over each time.

## Leaving my own changes alone

If I've run `nh os switch` to try something, or rolled back after a bad update, the timer shouldn't undo that at midnight. The unit writes down the last system it installed in `followed`. If the running system isn't that one, it assumes I picked it, sends one notification per commit saying the machine runs a generation made by hand, and does nothing else.

Typing `upgrade` in my shell runs the same unit in a mode that takes main no matter what. A polkit rule lets anyone in `wheel` start that one service without a password, and nothing else.

## Bugs I ran into

If the power went out in the middle of an install, things got stuck. `nixos-rebuild` sets the system profile before it writes the boot entry, so the profile would say new and the bootloader old, and the check in step 3 would never notice. Now the unit creates a `pending` file before installing and removes it afterwards, and if a `pending` file is still there, it installs again.

The timer also used to fire before wifi was up. With `Persistent=true` a missed run happens at boot, usually before there's a network, so in automatic mode `ls-remote` now gets five tries a minute apart.

It runs twice a day, at midnight and at 13:00, with up to an hour of random delay. The 13:00 run is for laptops that were off at midnight, because the catch-up at boot often happens before I've logged in and the Pangolin tunnel is up.

The service has `restartIfChanged = false`. Without it, switching to a new system could stop the very unit doing the switching.

Notifications go to the session bus of everyone who's logged in. If nobody is, the unit doesn't count the commit as told, so the message shows up once someone logs in.

## The downsides

Booting into the new system instead of switching live means a fix only arrives after a reboot. Most of my breakages happened when switching under a running desktop, so I'm fine with that, and switching live is one option away (`host.upgrade.operation = "switch"`).

It also trusts CI completely. If a broken system builds, every machine boots into it. The previous system is one key press away in the boot menu, and `tests/upgrade.nix` runs the unit in a VM on every `nix flake check`, but there's no test machine that gets updates first. For four machines that's been fine so far.
