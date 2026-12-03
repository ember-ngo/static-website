# Static Blog

Markdown posts → prerendered static HTML (Angular + Analog + Angular Material),
hosted on Cloudflare Pages at https://ember.ngo (static files only, no Worker).

## Writing

Posts live in their own repository,
[ember-ngo/blog-posts](https://github.com/ember-ngo/blog-posts), checked out
here as a git submodule at `content/`.

- Clone with `git clone --recurse-submodules`, or run
  `git submodule update --init` in an existing clone.
- Write and commit posts inside `content/` (it is the blog-posts repo) and push
  them there. Then commit the updated `content` pointer in this repo so builds
  pick up the new posts.
- Pull the latest posts with `git submodule update --remote content`.

```
content/
  about.md            -> /about
  b/<slug>.md         -> /b/<slug>         (official posts, latest 10 on /)
  u/<user>/<slug>.md  -> /u/<user>/<slug>  (latest 10 on /u/<user>)
  media/<file>        -> /media/<file>     (images and other files posts use)
```

Front matter:

```yaml
---
title: Post Title
published: 2026-11-25
updated: 2026-11-25
summary: One-line description shown in lists.
---
```

- Link to other posts with relative links to the real file, e.g.
  `[Welcome](../../b/welcome.md)`. The build rewrites them to `/b/welcome`.
- Put images in `content/media/` and reference them with absolute paths:
  `![Photo](/media/photo.jpg)`. Commit them together with the post.
- A new user is just a new folder under `content/u/`. The sidenav links are in
  `src/app/app.ts`; the site name is in `src/app/shared/site.ts`.

## Commands

| Command           | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `npm start`       | Dev server at http://localhost:4200                                |
| `npm run build`   | Prerender everything into `dist/analog/public`                     |
| `npm run preview` | Serve the build locally the way Pages will (`wrangler pages dev`)  |
| `npm run deploy`  | Build and deploy to Pages (`wrangler pages deploy`)                |

## Hosting on Cloudflare

`dist/analog/public` is plain static files: one `.html` per route, hashed JS/CSS
under `/assets`, your `/media`, a `404.html` and a `_headers` file.

`wrangler.jsonc` configures the Cloudflare Pages project `ember-ngo`
(`pages_build_output_dir` points at the build output).

One-time setup:

```sh
npx wrangler login
npx wrangler pages project create ember-ngo --production-branch main
```

Then attach the domain: dashboard → Workers & Pages → `ember-ngo` → Custom
domains → Set up a custom domain → `ember.ngo`. The `ember.ngo` zone must be on
this Cloudflare account (nameservers pointed at Cloudflare) to use the bare apex.

Publish:

```sh
git submodule update --remote content   # latest posts
npm run deploy                          # build + wrangler pages deploy
```

Deploying from a branch other than `main` creates a preview deployment, not
production.

How it fits Cloudflare's static model:

- Routes are written as `b/welcome.html` (not `b/welcome/index.html`); Pages
  serves it at `/b/welcome` and redirects `/b/welcome.html` there.
- `404.html` is served with a 404 status for unknown paths.
- `public/_headers` caches `/assets/*` for a year (file names are content-hashed)
  and `/media/*` for a day.
- Limits to keep in mind: 20,000 files and 25 MiB per file.

## How it's wired

- `vite.config.ts`: Analog config. `content/` is a content dir, every file in it
  is prerendered, `.md` links are rewritten, and output is flat `.html`.
  `content/media/` is served at `/media/` in dev and copied into the build.
- `src/app/shared/content.ts`: loads front matter (lists) and rendered posts.
  Posts are resolved before a page renders, so prerendered HTML and hydration match.
- `src/app/pages/`: Analog file-based routes.
- `src/app/shared/theme.service.ts` + the inline script in `index.html`:
  Light / Dark / System via Material 3 `light-dark()` tokens and `color-scheme`,
  saved in `localStorage` and applied before first paint.
