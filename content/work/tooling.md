---
title: "Before the flake: MSP scripts and a VM request form"
date: 2023-08-08
weight: 60
label: scripting / web
stack: [bash, powershell, python, flask, ansible, vsphere]
description: "Six years of management scripts from MSP work, from a 2017 Zabbix installer to Exchange Online tenant checks, and a Flask form that turned a VM request into an Ansible run against vSphere."
---
Before everything was declarative, it was scripted. A lot of what now lives in NixOS modules and pipelines started as a script that turned a job I kept doing by hand into one command.

## The script collection

One repository holds the management scripts, fixes and one-offs from 2017 to 2023. The early ones are bash: installers for Zabbix and Observium on CentOS 7, and a vsftpd setup that creates FTP users.

Most of it is PowerShell, because most of an MSP's estate is Windows:

- **Deployment**: AD DS and Remote Desktop Services servers, RemoteApp publishing
- **Microsoft 365**: storage per user across every partner tenant, audit logging switched on in bulk, licensed mailboxes, warning banners
- **Servers**: VM replication health, service checks and a service monitor, OneDrive sync status, SNMP setup, NTFS permission exports, a print spooler reset
- **FSLogix**: converting FSLogix profiles back to local profiles, one at a time or in batches

Reading them back, the shift is visible: the early scripts install a thing once, the later ones check that many things are still right. That second kind is where the declarative work came from.

## A web form for vSphere VMs

A small Flask app from 2023: a form with a name, template, CPUs, memory and disk size, which hands the values to an Ansible playbook that builds the VM in vSphere. Asking for a VM no longer meant knowing the vSphere client or Ansible.

It did its job on an internal network. Today I'd pass the values to Ansible as arguments instead of building a shell command from form input, and run it through a job queue so the page can report whether the build worked.
