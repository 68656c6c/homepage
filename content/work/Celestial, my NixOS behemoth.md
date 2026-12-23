---
share: true
category: work
title: "Celestial, my NixOS behemoth"
date: 2026-11-29
slug: celestial
weight: 10
label: nixos
stack: [nix, home-manager, github actions, sops]
source: https://github.com/68656c6c/celestial
toc: true
description: "The flake behind my desktop and three laptops, how I put it together and why none of them compile anything themselves."
---
```mermaid
block-beta
  %% caption: FIG. 02 // built once, downloaded everywhere
  columns 4
  block:flow:4
    columns 4
    ce["celestial"] ci["CI"] ca["cache"] space
    space:4
  end
  block:hosts["HOSTS"]:4
    columns 4
    io["io"] ga["ganymedes"] ny["nymphe"] ap["aphrodite"]
  end
  ce --> ci
  ci --> ca
  ca -.-> hosts
  class ce hot
  classDef hot stroke:#e0413f
  style flow fill:none,stroke:none
  style hosts fill:none,stroke:#9c7c76,stroke-dasharray:4 4
```

Celestial is the repository behind every machine I use day to day: one desktop and three laptops, all NixOS, all from one flake. They're named io, ganymedes, nymphe and aphrodite, because I needed names and Jupiter has plenty of moons.

This page is about how it's put together and why. Installing, keys and Secure Boot are covered in the [README](https://github.com/68656c6c/celestial#readme).

## Why

With four machines, they drift apart. Something gets installed on one and not the others, a setting gets changed on another, and a laptop that sits in a drawer for a month is a month behind. Having to do the same thing four times irks me, so I wanted all of them described by the same repository, where a change I make once ends up everywhere and I can actually read what a machine is supposed to be. I also didn't want any of them compiling things, because a laptop on battery shouldn't be building a kernel.

## A host is a folder

`flake.nix` doesn't keep a list of hosts. Every folder under `system/per_host/` is a host, and `mkHost` builds each one from the same layers:

```
system/                     baseline every machine gets
system/per_host/<name>/     what makes this one different
diy-modules/                the host.* options those folders fill in
user/artesia/               home-manager, the same on every host
imports/                    third-party modules (home-manager, sops-nix, disko, lanzaboote)
overlays/                   newer versions of a few apps, plus my own packages as pkgs.diy
```

Adding a machine means adding a folder. CI asks the flake for `nixosConfigurations`, gets the folder names back and builds a job for each, so there's no list I have to keep in sync. The catch is that the folder name is the machine's name, so renaming the folder renames the machine.

## Facts about a machine, written down once

Each machine's details are `host.*` options set in its own folder, defined in `diy-modules/`, and everything else reads them from there:

| Fact | Read by |
|---|---|
| `host.monitors` | niri and sway output blocks, generated |
| `host.disk` | disko's partition layout |
| `host.dmi` | the installer, to recognise the machine |
| `host.gpu`, `host.cursor` | drivers, cursor size in the user layer |

Monitors were the reason I started doing this. io has three screens, the laptops have one each, and niri and sway both want positions and scales in their own format. Now I describe the screens once and both configs are generated from that, so they can't end up disagreeing with each other.

On top of that there are switches like `host.laptop`, `host.secureboot`, `host.gaming` and `host.upgrade`. Each one turns on a group of settings, so a host's file mostly just says what kind of machine it is.

## Secrets turn things on

There's one sops file, encrypted for every host's age key and a backup key. A few modules don't have an enable option at all, they switch on when their secret is there. `host_backup.nix` starts a daily restic backup of my home directory once the file has a `<hostname>-restic` entry, and `host_atuin.nix` logs in to the sync server once it has `atuin`.

The downside is that you can't tell from a host's folder that it's being backed up, you have to know how it works. I'm fine with that, because with an enable flag and a secret I'd have two things that can disagree, and a config that builds but breaks the moment it runs.

## Built once, downloaded everywhere

1. On whatever machine I'm at, I run `deploy "message"`. It rebases onto main, formats, lints and switches that machine, and only then commits and pushes.
2. GitHub Actions builds every host from that push and pushes the results to [attic](/work/attic-behind-tailscale/), my own binary cache. The few packages that take ages to build go to cachix as well.
3. The other machines follow main by themselves twice a day and only download what CI already built. That part has [its own page](/work/following-main/).

So nothing gets compiled on a host. If CI didn't build it, the host doesn't take it, and a machine I've switched by hand is left alone until I tell it otherwise.

Updates to the lock file go the same way. `update-flake.yml` bumps `flake.lock` every Monday, and the pinned extras (AppImage browsers, the Pangolin client, VS Code extensions) every day. It builds every host before it opens a pull request, so if there's a PR, it already builds, and merging it is the upgrade.

## The installer knows nothing

The installer ISO doesn't contain any of my configuration. It boots, clones the repository and runs `scripts/setup-host.sh`, which is the same script I'd run on a machine that already has NixOS. If the machine's DMI name matches a host's `host.dmi`, it gets installed as that host, and a new machine gets a folder made from what its hardware reports.

Because it clones when it runs, the stick doesn't go out of date when I change a host. CI only rebuilds the image when `installer/`, `flake.nix` or the lock file changes.

There's an optional second stick, labelled `CEL_KEYS`, with the host's age key, disk passphrase and wifi profiles. With that plugged in the install doesn't ask anything, and secrets work from the first boot.

## The downsides

Because every machine follows main, a bad merge ends up on all of them. Hosts take a new system at the next boot instead of switching while I'm using them, they never overwrite something I built by hand, and they only take what CI could build. That still assumes that if it built, it works, and `nix flake check`, with a VM test of the upgrade unit, is most of what checks that.

The cache runs on my home connection. CI pushes through it and every machine away from home pulls through it, so when my connection at home is slow, so is everything else. Cachix covers the packages that matter most, but the free tier is 5 GB, so only a short list goes there.

And honestly, Nix took me a while. I spent weeks on the language before this structure made sense, and it's still easy to write something that evaluates fine and does the wrong thing.

## More

The [structure doc](https://github.com/68656c6c/celestial/blob/main/docs/structure.md) has diagrams and a table of where a change should go. You're welcome to clone it, but my secrets won't do you any good, and the layout is whatever made sense to me at the time.
