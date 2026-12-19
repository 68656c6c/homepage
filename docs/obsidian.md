# Publishing from Obsidian

Notes go from the vault to the site with the [Enveloppe](https://enveloppe.github.io/) plugin. Enveloppe opens a pull request, CI builds and checks the site, and the merge to `master` deploys it to GitHub Pages. Nothing else needs doing by hand.

## Enveloppe settings

**GitHub**

| Setting | Value |
| --- | --- |
| Repository | `68656c6c/homepage` |
| Main branch | `master` |
| Automatically merge pull request | on |

**Upload**

| Setting | Value |
| --- | --- |
| Folder reception | Property key |
| Frontmatter key | `category` |
| Root folder | `content` |
| Default folder | `content/post` |
| Frontmatter title (file name) | on, key `title` |
| Attachment folder | `content/images` |
| Auto clean-up | **off** (the work pages and older posts only exist in this repository, clean-up would delete them) |

`category: post` lands in the blog, `category: work` on the work page. A note without the key goes to the blog.

**Content**

| Setting | Value |
| --- | --- |
| Internal links | on |
| Wikilinks to Markdown link | on |
| Text replacement | see below |

Hugo resolves links to other notes by their path, so a converted `[[Other note]]` lands on that note's page, whatever its URL.

### Text replacement: spaces in links

Obsidian names pasted images `Pasted image 20261219110000.png`. Markdown does not allow a space in a link, so the image silently disappears. Add one text replacement, run **after** the other conversions:

| Replace | With |
| --- | --- |
| `/\]\(([^)<>"]*\s[^)<>"]*)\)/g` | `](<$1>)` |

It wraps any link target that contains a space in `<…>`, which Markdown accepts. CI fails the pull request if an image or link still does not resolve.

## Frontmatter

Blog post:

```yaml
---
share: true
category: post
title: How to use Pathbuilder 2e
date: 2026-12-19
slug: pathbuilder-2e
description: One sentence for search results and link previews.
tags:
  - tabletop
---
```

Work page:

```yaml
---
share: true
category: work
title: My homelab
date: 2026-12-19
slug: homelab
weight: 5
label: homelab
stack: [proxmox, nixos]
repo: https://github.com/68656c6c/example
description: One sentence for the work list and link previews.
---
```

- `share: true` publishes the note; remove it to unpublish.
- `draft: true` keeps a published note off the site.
- `slug` sets the URL. Without it the URL comes from the title, and renaming the note changes the URL; if that happens, add the old path under `aliases` so it redirects.
- `weight` orders the work page, lowest first.
- `toc: true` adds a contents box to long pages.

Write alt text for images in Obsidian as `![[image.png|what the image shows]]`. A bare file name is dropped, because "Pasted image 2026….png" tells a reader nothing.

## Diagrams

Write a Mermaid block; Obsidian previews it, the site draws it in the theme's colours. A `%% caption:` comment becomes the caption under the diagram (Mermaid ignores comments, so Obsidian's preview is unaffected):

````markdown
```mermaid
block-beta
  %% caption: FIG. 01 // two sites, six machines, three copies
  columns 7
  block:A["SITE A"]:3
    columns 3
    a1["node 1"] a2["node 2"] a3["node 3"]
  end
  vpn<["vpn"]>(x)
  block:B["SITE B"]:3
    columns 3
    b1["node 1"] b2["node 2"] b3["node 3"]
  end
  A --> bk["backup server"]
  class bk hot
  classDef hot stroke:#e0413f
```
````

- `block-beta` is for pictures of how things sit together; `flowchart` and `sequenceDiagram` for processes.
- `block:ID["TITLE"]:N` is a titled group spanning N columns; the title is placed in its top-left corner.
- `class X hot` with the `classDef hot` line highlights a box in red.
- In flowcharts `==>` draws a red push arrow and `-.->` a dashed pull arrow.

Mermaid (`themes/ophan/static/js/vendor/mermaid.min.js`, version 11.17.2) only loads on pages that contain a diagram.
