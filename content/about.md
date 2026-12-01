---
title: "About"
description: "Who I am, where the homelab came from and what I do when I'm not behind a terminal."
---
I love automation, solving problems, working out how to get to a solution and thinking outside the box.

That's also the day job: I automate other people's infrastructure, so their machines keep working without someone babysitting them. Then I go home and do exactly the same thing to my own stuff. I've been on Linux for close to thirteen years and I don't see that changing.

## The homelab

It started when I was exploring Plex in its very early days. I was always taught to sail the seven seas: we could never really afford to do much when we were little, so that was our main form of entertainment, and I read somewhere that people hosted their files instead of keeping physical copies.

Around the same time I got really interested in Minecraft as a kid and hosted my own server. I remember taking it out to Lebanon on a disc, because I had to leave for vacation and there were other people relying on me for that server, so I needed a backup to bring with me and host it from there. When I arrived at my grandparents' home and tried to extract the files, the disc was scratched up enough that it wasn't salvageable.

Honestly, it was always just stubbornness and the idea that I wanted to do something with it. Then came the layers that made me, me: education, friends who do the same thing, my first Arch Linux install and ricing it, and browsing /r/unixporn (no, it's not actual porn) for inspiration on how others do things, how they write their scripts or lay out their aesthetics.

I've had a proper homelab for over eight years now. For most of that it was a server rack, which was loud and not cheap to keep running. I loved it anyway.

These days it's six Lenovo M720q's in two Proxmox clusters, each in a different place, with backups on site, off site and at a friend's house.

It has also grown well past being a test environment, into something closer to an obsession. I use it for a lot of my day-to-day work. It's where my documentation lives, where my passwords are managed and how I keep my life organised. So it gets treated like production: the whole thing lives in one repository and nothing changes unless it goes through a pull request. There's a [longer write-up](/work/homelab/) if you want the details.

That makes two NixOS flakes in total: homelab for the lab, and [celestial](/work/celestial/) for my desktop and laptops.

## How I work

I trust a config much more than clicks I performed while tired and immediately forgot about, or commands that for some reason never reached the server's history, leaving me to guess at the what and the how. This way I can actually read and verify what is on the server. And because it's declarative and reproducible, I can give it a level of trust I never thought was possible.

Everything I have to do more than once irks me to no avail. I either forget about it entirely or solve it in whichever way possible. That includes literally everything, from the way I have hotkeys set up on my NixOS stack for my personal computers to an ErgoDox EZ that is wired to a lot of shortcuts that make things easier on myself.

I also keep as little as possible reachable from the internet. Most of what I run only answers on Tailscale, or comes in through a tunnel I host myself.

## Away from the terminal

I love games. In my free time I'm usually playing some indie horror game, and I make small ones in Godot too. Two so far, both for game jams: [3ft Under and Somnambulist](/work/game-jams/), and both are on [itch.io](https://artesia-dev.itch.io/). I also run Pathfinder 2E and Starfinder 2E, and the house rules live on this site so nobody has to remember them.

I occasionally do the Strong Viking runs. I love going through antique stores, I collect a lot of small oddities for around the house, and there are trinkets all around.

The rest of my time goes to enjoying life: going on vacations, spending time with friends and family, and reading books.

Code is on [GitHub](https://github.com/68656c6c), and the blog has an [RSS feed](/index.xml) if you're into that.
