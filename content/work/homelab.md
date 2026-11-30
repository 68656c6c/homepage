---
title: "Eight years of homelab, from a rack to six tiny boxes"
date: 2026-11-30
weight: 5
label: homelab
stack: [proxmox, nixos, opentofu, ansible, forgejo]
description: "Two Proxmox clusters in two places, built from six Lenovo M720q machines, with backups in three more: how a full server rack shrank into something that runs itself."
---
I've run a homelab for more than eight years. For most of that it lived in my own server rack: full-size servers, the noise and the power bill that come with them, and a lot of what I know about infrastructure learned by breaking it at home first.

## Smaller on purpose

The rack is gone. Everything now runs on six Lenovo ThinkCentre M720q machines, split into two Proxmox clusters at two different locations. Either site can lose power or its uplink without the other noticing, and the services everything leans on (DNS, DHCP, identity) run at both.

Small machines changed the design more than the hardware. With no spare capacity to throw at a problem, every VM has to earn its place, and a node has to be replaceable from a repository rather than from memory.

## One repository, nothing by hand

The whole lab is one repository. A single YAML file lists the sites, networks, nodes and machines, and every tool reads from it:

- **OpenTofu** creates the VMs, DNS records and tunnels
- **Ansible** configures the Proxmox hosts and the firewalls
- **NixOS** defines every guest, built from one flake
- **Forgejo Actions** builds what a change touches, deploys what differs, runs a daily drift check and a monthly restore test

Nothing changes outside a merged pull request. If a machine dies, the replacement comes back from `main`.

## Backups in three more places

Backups go to a backup server on site, then off site, then to a third copy at a friend's place. The monthly restore test is the part that makes the rest worth having: a backup nobody has restored is a hope, not a backup.

## Reaching it

Nothing in the lab has an open port to the internet. Public services go out through a self-hosted tunnel, everything else sits on a tailnet. The binary cache is a good example of how that works in practice: [a binary cache that isn't on the internet](/work/attic-behind-tailscale/).
