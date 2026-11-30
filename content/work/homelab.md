---
title: "Eight years of homelab, from a rack to six tiny boxes"
date: 2026-11-30
weight: 5
label: homelab
stack: [proxmox, nixos, opentofu, ansible, forgejo]
figure: homelab
figure_caption: "FIG. 01 — two sites, six machines, three copies"
description: "Two Proxmox clusters in two places on six Lenovo M720q's, backups in three more, and one repository that describes all of it."
---
I've run a homelab for more than eight years. Most of that time it lived in my own server rack, with full-size servers and the noise and power bill that come with them. A lot of what I know about infrastructure I learned by breaking something in there first.

## Smaller

The rack is gone. Everything runs on six Lenovo ThinkCentre M720q's now, split into two Proxmox clusters at two different locations. If one site loses power or its connection, the other keeps going, and DNS, DHCP and identity run at both.

Going small changed how I build things more than the hardware did. There's no spare capacity to throw at a problem anymore, so a VM has to be worth its RAM, and a node has to be something I can rebuild from the repository rather than from memory.

## One repository

The whole lab is in one repository. A YAML file lists the sites, networks, nodes and machines, and the tools read from that:

- OpenTofu creates the VMs, DNS records and tunnels
- Ansible sets up the Proxmox hosts and the firewalls
- NixOS defines every guest, from one flake
- Forgejo Actions builds what a change touches, deploys what's different, checks for drift every day and does a restore test once a month

Nothing changes unless it's merged into `main`. If a machine dies, its replacement comes from there.

## Backups

Backups go to a backup server on site, then off site, and a third copy sits at a friend's place. The monthly restore test is the bit I care about most, because I'd rather find out a backup is broken on a quiet Sunday than on the day I need it.

## Getting in

Nothing in the lab has a port open to the internet. Public services go out through a tunnel I host myself, and everything else is on a tailnet. The binary cache is a good example of how that works: [a binary cache that isn't on the internet](/work/attic-behind-tailscale/).
