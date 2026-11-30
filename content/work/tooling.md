---
title: "Before the flake: scripting and a VM request form"
date: 2023-08-08
weight: 60
label: scripting / web
stack: [bash, powershell, python, flask, ansible, vsphere]
description: "Over seven years of bash, PowerShell and Python, close to thirteen on Linux, and a Flask form that turned a VM request into an Ansible run against vSphere."
---
Before I did any of this declaratively, I did it with scripts. A lot of what's in my NixOS modules and pipelines now started as a script I wrote because I was tired of typing the same commands.

## Scripts

I've written bash, PowerShell and Python for over seven years. Bash for anything Linux, PowerShell because most of what an MSP looks after is Windows and Microsoft 365, and Python once a script gets too big for either.

I've used Linux as my own system for close to thirteen years. My [dotfiles from 2016](https://github.com/68656c6c/2016-dotfiles) are a tiling setup on X: bspwm with sxhkd for keybindings, polybar, compton, zsh, ncmpcpp for music and a couple of scripts for dual screens. Ten years later it's a NixOS flake, [celestial](/work/celestial/). Still my own config in a repository, it just covers the whole machine now instead of a few files in my home directory.

## A web form for vSphere VMs

A small Flask app from 2023. You fill in a name, template, CPUs, memory and disk size, and it hands those to an Ansible playbook that builds the VM in vSphere. That way, asking for a VM didn't mean knowing your way around the vSphere client or Ansible.

It only ever ran on an internal network. If I wrote it again I'd pass the values to Ansible as proper arguments instead of building a shell command out of the form, and run the jobs through a queue so the page could tell you whether the build actually worked.
