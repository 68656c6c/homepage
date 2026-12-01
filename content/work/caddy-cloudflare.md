---
title: "A Caddy image with Cloudflare DNS"
date: 2025-01-15
weight: 40
label: container image
stack: [docker, caddy, cloudflare]
repo: https://github.com/68656c6c/caddy-cloudflare
description: "A Caddy v2 image with the Cloudflare DNS module built in, so internal services get real certificates through the DNS-01 challenge without opening port 80."
---
Stock Caddy can't solve the ACME DNS-01 challenge against Cloudflare, and the HTTP-01 challenge needs the service to be reachable from the internet. For anything internal that's exactly what I don't want. I want a valid certificate on a name that only resolves inside the lab.

So I built my own Caddy image with the `caddy-dns/cloudflare` module baked in. Give it a scoped Cloudflare API token and Caddy proves it owns the domain through a TXT record. Nothing has to listen publicly.

The how-to is on the blog: [Build your own Caddy V2 + Cloudflare docker image]({{< relref "/post/Build your own Caddy V2 + Cloudflare docker image.md" >}}). The image itself is in the [repository](https://github.com/68656c6c/caddy-cloudflare).
