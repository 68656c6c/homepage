---
title: "Pushing to my Attic cache from GitHub Actions over Tailscale"
date: 2026-11-29
weight: 20
label: ci / networking
stack: [attic, tailscale, github actions, nix]
repo: https://github.com/68656c6c/celestial/blob/main/.github/actions/attic/action.yml
toc: true
description: "How GitHub Actions pushes NixOS builds into my own attic cache, which only answers on my tailnet and lab network, with no open port and a real certificate."
---
Every push to [celestial](/work/celestial/) builds four NixOS systems on GitHub's runners, and those builds have to end up in attic, the binary cache in my lab, so that my machines can actually download them instead of compiling everything themselves. The easy way would have been to just put attic on the internet, and honestly, I didn't want to.

## The problem

GitHub's runners sit in someone else's datacentre, on addresses I don't control, and they need to reach attic while nothing else on the internet can. I also wanted attic to keep its real certificate on its normal name, because I didn't want `--insecure` anywhere or a second hostname that only exists for CI. And whatever the runner is holding shouldn't get it into anything other than attic.

## How it fits together

<figure class="diagram">
<svg viewBox="0 0 760 290" role="img" aria-labelledby="d1t">
  <title id="d1t">GitHub runner joins the tailnet as tag:github-ci and pushes to attic on port 443. Lab hosts read from attic directly; remote hosts read through Pangolin.</title>
  <defs>
    <marker id="ap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="arrow push" d="M0,0 L10,5 L0,10 z"/></marker>
    <marker id="al" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="arrow pull" d="M0,0 L10,5 L0,10 z"/></marker>
  </defs>
  <rect class="box net" x="10" y="14" width="560" height="120" rx="3"/>
  <text class="net" x="24" y="34">TAILNET</text>
  <rect class="box" x="30" y="56" width="180" height="58" rx="2"/>
  <text x="46" y="81">github runner</text>
  <text class="small" x="46" y="99">ephemeral, tag:github-ci</text>
  <rect class="box hot" x="410" y="56" width="140" height="58" rx="2"/>
  <text x="426" y="81">attic</text>
  <text class="small" x="426" y="99">port 443 only</text>
  <path class="edge push" d="M210 85 L406 85" marker-end="url(#ap)"/>
  <text class="small" x="236" y="76">attic push</text>
  <text class="small" x="236" y="104">WireGuard</text>
  <rect class="box" x="410" y="214" width="140" height="58" rx="2"/>
  <text x="426" y="239">lab hosts</text>
  <text class="small" x="426" y="257">same LAN</text>
  <rect class="box" x="596" y="214" width="150" height="58" rx="2"/>
  <text x="612" y="239">remote hosts</text>
  <text class="small" x="612" y="257">via Pangolin</text>
  <path class="edge pull" d="M480 116 L480 210" marker-end="url(#al)"/>
  <path class="edge pull" d="M552 100 C 640 110, 668 160, 671 210" marker-end="url(#al)"/>
  <text class="small" x="490" y="170">substitute</text>
</svg>
<figcaption>Red is the push from CI, the dashed lines are hosts reading. Nothing in this picture listens on a public address.</figcaption>
</figure>

For the length of one job the runner joins my tailnet as a temporary device tagged `tag:github-ci`. The tailnet policy only lets that tag reach attic on port 443, and when the job ends the device disappears again.

## Getting the runner onto the tailnet

Tailscale's own GitHub Action handles the joining part. I give it an OAuth client instead of an auth key, because auth keys expire after 90 days and client secrets don't, and the client can only create keys for the tags it owns.

```yaml
- name: Join the tailnet
  if: inputs.tailscale-client-id != ''
  uses: tailscale/github-action@064b10558093f38325e838ddea35486bdc6b1d5c # v4.4.0
  with:
    oauth-client-id: ${{ inputs.tailscale-client-id }}
    oauth-secret: ${{ inputs.tailscale-secret }}
    tags: tag:github-ci
    ping: attic
```

I created the OAuth client in the Tailscale admin console with permission to write auth keys for `tag:github-ci` and nothing else. Its ID and secret are stored in the repository as `TS_OAUTH_CLIENT_ID` and `TS_OAUTH_SECRET`. The `ping` input makes the step wait until attic actually answers, so the next step doesn't start before the connection is up.

In the policy attic is tagged `tag:attic`, and one grant joins the two:

```json
{
  "tagOwners": {
    "tag:github-ci": ["autogroup:admin"],
    "tag:attic": ["autogroup:admin"]
  },
  "grants": [
    { "src": ["tag:github-ci"], "dst": ["tag:attic"], "ip": ["443"] }
  ]
}
```

Nothing else in the policy mentions `tag:github-ci`, which means that if a workflow ever gets compromised, the device it ends up with can talk to a binary cache, and that's it.

## Keeping the certificate valid

Attic's certificate is for `attic.cl2.artesia.cloud`. On the tailnet the machine is just `attic` at a `100.x` address, so that name breaks TLS, and the public name points at an address the runner can't reach anyway.

One line in `/etc/hosts` solves it. After joining, the action looks up attic's tailnet address and points the public name at it:

```bash
host="${PUBLIC_URL#*://}"; host="${host%%/*}"
address="$(tailscale ip -4 "$TAILNET_HOST")"
echo "$address $host" | sudo tee -a /etc/hosts >/dev/null
```

After that everything in the job uses the normal URL and gets the normal certificate, without ever knowing the traffic is going over WireGuard.

## Useful error messages

I don't want to do guesswork on a failed run, so the errors say where to look. The next step checks the cache is answering by fetching `nix-cache-info`. It tries ten times, because a new node can take a few seconds to get a direct path, and if it gives up, this is what I get:

> `nix-cache-info` did not answer with 200; 401 means the cache is not public, no answer over the tailnet means the ACL does not let the runner's tag reach attic on 443 or attic's firewall drops it.

It also warns when Tailscale couldn't get a direct connection and went through a relay, because that turns a ten-minute push into an hour. `tailscale ping` prints the lab's public IP and these logs are public, so the action strips the address out with `sed` and only says whether the path is direct.

## Pushing in the right order

`scripts/build-hosts.sh` skips a host if its system is already in attic, by checking for the toplevel's `.narinfo`. That only works if the toplevel is uploaded last. Attic uploads a closure in whatever order it likes, so a push that died halfway could leave the toplevel sitting there with its dependencies missing, and the next run would skip it as if everything was fine.

So the script pushes everything except the toplevel first, and then the toplevel by itself:

```bash
nix-store -qR "$out" | grep -vxF -- "$out" | attic push --stdin --no-closure "$CACHE_NAME" \
  && attic push --no-closure "$CACHE_NAME" "$out"
```

If the toplevel's narinfo is there, the whole system is there, and the hosts rely on that too.

## When attic is down

The attic step has `continue-on-error`. If it fails the hosts still build, the slow packages still go to cachix, and the job goes red at the end so I actually see it. Pull requests and Dependabot runs don't get secrets, so they build without pushing. When attic is up the runner reads from it too, at priority 45, after cachix. Both have what CI built, but cachix is a CDN, and attic shares my home connection with every other job in the run.

## Reading from the cache

Anyone can read from the cache, so hosts don't need a token, but they do need to be able to reach it. On the lab network the name points straight at attic. Anywhere else it only works over the tailnet or through Pangolin, the self-hosted tunnel every host runs. A laptop on hotel wifi without either just doesn't get the cache, and falls back to cachix and building. `fallback = true` and a five-second connect timeout make sure an unreachable cache doesn't hold up a switch.

## Next

The OAuth secret is the one credential here that really matters, and it's stored in GitHub. With workload identity federation the runner would prove who it is with GitHub's OIDC token instead, and there would be no stored secret at all. Tailscale supports that now, so that's what I want to try next.

The other problem is my home connection. Four jobs pushing several gigabytes each at the same time is slow, and skipping hosts only helps once they're already cached. A runner inside the lab would avoid the tailnet hop completely, but then I'd be the one running and patching that runner.
