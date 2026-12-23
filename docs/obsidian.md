# Publishing from Obsidian

Notes go from the vault to the site with the [Enveloppe](https://enveloppe.github.io/) plugin. Enveloppe opens a pull request, CI builds and checks the site, and the merge to `master` deploys it to GitHub Pages. Nothing else needs doing by hand.

## Enveloppe settings

In the order the settings window shows them. Anything not listed stays at its default.

### GitHub config

| Setting | Value |
| --- | --- |
| Repository | `68656c6c/homepage` |
| Main branch | `master` |
| Automatically merge pull request | on |

### File paths

| Setting | Value |
| --- | --- |
| File tree in repository | Property key |
| Default folder | `content/post` |
| Property key | `category` |
| Root folder | `content` |
| Set the key where to get the value of the filename | on, `title` |
| Apply edit on the folder path or the filename | none |
| Folder note | off |

`category: post` lands in the blog, `category: work` on the work page. A note without the key goes to the blog.

### Content

**Links**

| Setting | Value | Why |
| --- | --- | --- |
| Internal links | on | |
| Convert internal links pointing to unpublished notes | off | |
| Unlink unshared files | on | a link to a note that isn't published becomes plain text, not a dead link |
| Relative path | on | Hugo resolves `../post/Other note.md` to that note's page, whatever its URL |
| [[Wikilinks]] to [MDlinks](links) | on | |
| Wiki display text | on | `[[note\|my words]]` keeps "my words" as the link text |
| Sluglify markdown links | Disable | files are named after their titles, spaces included; slugified links would point at files that don't exist |
| Slugify anchor markdown link | Disable | |

**Main text**

| Setting | Value | Why |
| --- | --- | --- |
| Markdown hard line break | off | the site already treats a single line break as a new line, like Obsidian |
| Dataview | off | |
| Text replacer | one entry, see below | |

Obsidian names pasted images `Pasted image 20261219110000.png`. Markdown does not allow a space in a link, so the image would silently disappear. The text replacer wraps any link target that contains a space in `<…>`, which Markdown accepts:

| Replace | With |
| --- | --- |
| `/\]\(([^)<>"]*\s[^)<>"]*)\)/g` | `](<$1>)` |

Run it after the other conversions. CI fails the pull request if an image or link still does not resolve.

**Tags**

| Setting | Value |
| --- | --- |
| Inline tags | off |
| Convert properties/dataview fields into tags | empty |
| Exclude value from conversion | empty |

### Attachment & embeds

| Setting | Value | Why |
| --- | --- | --- |
| Send linked files | on | |
| Forced updates | **off** | on, it re-uploads every linked note on each push and overwrites changes made in the repository, such as a post's `slug` or `aliases` |

**Attachments**

| Setting | Value | Why |
| --- | --- | --- |
| Transfer attachments | on | |
| Structure | off | |
| Default attachment folder | `content/images` | the grey `docs/images` is only a placeholder: type the value in |
| Override attachments path | none | sorting images into sub-folders gains the site nothing; worth a rule only for non-image files, such as PDFs |
| Allow extensions not natively supported by Obsidian | empty | |
| Send files using a metadata field | empty | |

**Embed notes**

| Setting | Value |
| --- | --- |
| Transfer embedded notes | off |

### Plugin settings

Defaults are fine. If your version has **auto clean-up** (deleting files from the repository that are not in the vault), keep it **off**: anything published here but missing from the vault would be deleted.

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
source: https://github.com/68656c6c/example
description: One sentence for the work list and link previews.
---
```

- `share: true` publishes the note; remove it to unpublish.
- `draft: true` keeps a published note off the site.
- `slug` sets the URL. Without it the URL comes from the title, and renaming the note changes the URL; if that happens, add the old path under `aliases` so it redirects.
- `title` is also the file name in this repository. After changing a published title, delete the file with the old name, or both stay online.
- `source` links to the code behind a work page. Don't call it `repo`: Enveloppe reads that key as the repository to publish to.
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
- Lines between boxes in `block-beta`: `-->` arrow, `---` plain line, `<-->` both ends, `-.->` dashed, `==>` thick, `--o` circle end, `--x` cross end. A label goes in the middle: `A -- "vpn" --> B`. The `-->|vpn|` form is silently dropped, and a label on `<-->` loses the start arrow.
- A block arrow is a box shaped like an arrow, taking a grid cell: `id<["vpn"]>(x)`. Directions are `right`, `left`, `up`, `down`, `x` (both ways, horizontal) and `y` (both ways, vertical). The site stretches its shaft so the label sits clear of the heads.

Mermaid (`themes/ophan/static/js/vendor/mermaid.min.js`, version 11.17.2) only loads on pages that contain a diagram.
