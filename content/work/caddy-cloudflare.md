---
title: "Caddy with Cloudflare DNS"
date: 2025-01-15
weight: 40
label: container image
stack: [docker, caddy, cloudflare]
repo: https://github.com/68656c6c/caddy-cloudflare
description: "A Caddy v2 image with the Cloudflare DNS module built in, so internal services get real certificates through the DNS-01 challenge without opening port 80."
---
Stock Caddy can't solve the ACME DNS-01 challenge against Cloudflare, and the HTTP-01 challenge needs the service reachable from the internet. For anything internal that's the wrong trade: I want a valid certificate on a name that only resolves on the lab network.

The fix is a custom Caddy build with the `caddy-dns/cloudflare` module baked in. With a scoped Cloudflare API token Caddy proves domain ownership through a TXT record, so nothing has to listen publicly.

The how-to is on the blog: [Build your own Caddy V2 + Cloudflare docker image]({{< relref "/post/Build your own Caddy V2 + Cloudflare docker image.md" >}}). The image itself is in the [repository](https://github.com/68656c6c/caddy-cloudflare).
