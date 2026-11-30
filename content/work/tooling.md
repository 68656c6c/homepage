---
title: "Before the flake: scripting and a VM request form"
date: 2023-08-08
weight: 60
label: scripting / web
stack: [bash, powershell, python, flask, ansible, vsphere]
description: "Over seven years of bash, PowerShell and Python, close to thirteen on Linux, and a Flask form that turned a VM request into an Ansible run against vSphere."
---
Before everything was declarative, it was scripted. A lot of what now lives in NixOS modules and pipelines started as a script that turned a job I kept doing by hand into one command.

## Seven years of scripts

I've written bash, PowerShell and Python for over seven years. Bash for the Linux side, PowerShell because most of an MSP's estate is Windows and Microsoft 365, Python when a job outgrows both.

Linux has been my own platform for close to thirteen years. The [dotfiles from 2016](https://github.com/68656c6c/2016-dotfiles) are a tiling setup on X: bspwm with sxhkd for keybindings, polybar, compton, zsh, ncmpcpp for music and a couple of shell scripts for dual screens. Ten years on, the same idea is a NixOS flake, [celestial](/work/celestial/): still a repository of my own config, except now it describes the whole machine instead of the files in my home directory.

## A web form for vSphere VMs

A small Flask app from 2023: a form with a name, template, CPUs, memory and disk size, which hands the values to an Ansible playbook that builds the VM in vSphere. Asking for a VM no longer meant knowing the vSphere client or Ansible.

It did its job on an internal network. Today I'd pass the values to Ansible as arguments instead of building a shell command from form input, and run it through a job queue so the page can report whether the build worked.
