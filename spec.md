# Static Blog — Project Spec

## Overview

A static website generated from Markdown files written locally in VS Code. Built with Angular and Analog, prerendered to static HTML, and hosted on Ali's own server.

## Setup Steps (official tooling only)

1. Generate the project with the official Angular CLI: `ng new`.
2. Add Angular Material: `ng add @angular/material`.
3. Add Analog to the existing CLI project using Analog's official `ng add` migration (verify the exact command against current Analog docs before running).
4. Configure Analog content (Markdown + front matter) and static prerendering.

All scaffolding is done with official generators rather than hand-written boilerplate.

## Content Structure

```
content/
  b/            official posts   -> /b/<slug>
  u/
    ali/        Ali's posts      -> /u/ali/<slug>
public/
  media/        all images and media -> /media/<file>
```

- The file name (without `.md`) is the slug.
- Each user gets a folder under `content/u/`, so adding users later means adding a folder.

## Front Matter

```yaml
---
title: Post Title
published: 2026-11-25
updated: 2026-11-25
summary: One-line description shown in lists.
---
```

## Links Between Posts

- Written as standard relative Markdown links to the actual files, e.g. `[Welcome](../../b/welcome.md)`.
- VS Code provides autocomplete, broken-link warnings and click-through.
- At build time, file paths are rewritten to live URLs (`/b/<slug>` or `/u/<user>/<slug>`).

## Media

- All media lives in a single `public/media/` folder.
- Referenced with absolute paths, e.g. `![Photo](/media/photo.jpg)`.
- No automatic resizing; Ali prepares image sizes manually.

## Pages and Routes

| Route | Content |
| --- | --- |
| `/` | Latest 10 official posts |
| `/b/<slug>` | Official post |
| `/u/ali` | Ali's latest 10 posts |
| `/u/ali/<slug>` | Ali's post |
| `/about` | About page |

- Lists are sorted by publication date, newest first.
- No pagination for now.

## Navigation

- No top bar; content uses the full screen.
- A small floating button (Angular Material mini FAB) in the bottom-right corner opens a Material sidenav.
- Sidenav contains: Home, Ali, About, and the theme toggle.

## Theming

- Three modes: Light, Dark, System. Default is System.
- Implemented with Material 3 theming and the CSS `color-scheme` property.
- The user's choice is saved in `localStorage`.

## Design

Minimal and clean: readable typography, generous whitespace, comfortable line length.

## Out of Scope (for now)

- Pagination
- Multiple users (structure supports it)
- Image optimisation

## Sample Content

Placeholder content to be replaced later.

### content/b/welcome.md

```markdown
---
title: Welcome to the Site
published: 2026-11-20
updated: 2026-11-20
summary: A first hello and what to expect here.
---

Welcome! This is the first official post on the site.

Here we'll share news, updates and announcements. You can also read
[Ali's first post](../u/ali/hello-world.md) for a more personal take.
```

### content/b/site-update.md

```markdown
---
title: A Small Site Update
published: 2026-11-24
updated: 2026-11-25
summary: Dark mode has arrived.
---

The site now supports light, dark and system themes. Open the menu with
the button in the corner to switch.

This follows on from our [welcome post](welcome.md).
```

### content/u/ali/hello-world.md

```markdown
---
title: Hello, World
published: 2026-11-21
updated: 2026-11-21
summary: Why I started writing here.
---

I've wanted a quiet corner of the internet for a while, so here it is.

![A placeholder image](/media/placeholder.jpg)

See the [official welcome](../../b/welcome.md) for more about the site.
```

### content/u/ali/notes-on-markdown.md

```markdown
---
title: Notes on Writing in Markdown
published: 2026-11-23
updated: 2026-11-23
summary: Plain text, files and fewer distractions.
---

Writing in plain Markdown files keeps things simple: no editor to fight,
just text. Links like [this one](hello-world.md) point at real files,
and the build turns them into proper URLs.
```

### About page

```markdown
---
title: About Us
---

This site is home to official posts and personal writing by Ali.

More to come soon.
```
