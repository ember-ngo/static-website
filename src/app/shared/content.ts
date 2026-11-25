import { ActivatedRouteSnapshot } from '@angular/router';
import { MetaTag, RouteMeta } from '@analogjs/router';
import { SITE_NAME } from './site';

/**
 * Access to the Markdown files in /content.
 *
 * Uses Vite globs with the same queries Analog's content plugin compiles:
 *  - `?analog-content-list=true` -> the front matter only (eager, small)
 *  - `?analog-content-file=true` -> rendered HTML + front matter (lazy, one chunk per file)
 * Keys look like '/content/b/welcome.md'.
 */

export interface PostAttributes {
  title: string;
  published?: string | Date;
  updated?: string | Date;
  summary?: string;
}

export interface Post {
  /** Path inside content/ without extension, e.g. 'u/ali/hello-world'. */
  path: string;
  attributes: PostAttributes;
  /** Rendered HTML. */
  html: string;
}

export interface PostLink {
  title: string;
  summary?: string;
  published?: Date;
  url: string;
}

/** Number of posts shown on list pages. */
export const LIST_SIZE = 10;

const frontMatter = import.meta.glob<PostAttributes>('/content/**/*.md', {
  query: '?analog-content-list=true',
  import: 'default',
  eager: true,
});

const files = import.meta.glob<{ default: string; metadata: PostAttributes }>(
  '/content/**/*.md',
  { query: '?analog-content-file=true' },
);

const keyFor = (path: string) => `/content/${path}.md`;

export function toDate(value: string | Date | undefined): Date | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return isNaN(date.getTime()) ? undefined : date;
}

/** Loads one file, or null if it doesn't exist. */
export async function loadPost(path: string): Promise<Post | null> {
  const load = files[keyFor(path)];
  if (!load) return null;
  const mod = await load();
  return { path, attributes: mod.metadata, html: mod.default };
}

/** Latest posts directly inside a content folder (e.g. 'b' or 'u/ali'), newest first. */
export function latestPosts(folder: string, limit = LIST_SIZE): PostLink[] {
  const prefix = `/content/${folder}/`;
  return Object.entries(frontMatter)
    .filter(([key]) => key.startsWith(prefix) && !key.slice(prefix.length).includes('/'))
    .map(([key, attrs]) => ({
      title: attrs.title,
      summary: attrs.summary,
      published: toDate(attrs.published),
      url: key.slice('/content'.length).replace(/\.md$/, ''),
    }))
    .sort((a, b) => (b.published?.getTime() ?? 0) - (a.published?.getTime() ?? 0))
    .slice(0, limit);
}

/**
 * Route metadata for a page that shows one content file. `toPath` maps the
 * route to the file's path inside content/. Provides the `post` input
 * (resolved before the page renders, so prerendered HTML and hydration match),
 * the document title and the description meta tag.
 */
export function postRouteMeta(toPath: (route: ActivatedRouteSnapshot) => string): RouteMeta {
  const post = (route: ActivatedRouteSnapshot) => loadPost(toPath(route));
  return {
    resolve: { post },
    title: async (route) => {
      const p = await post(route);
      return p ? `${p.attributes.title} · ${SITE_NAME}` : `Not found · ${SITE_NAME}`;
    },
    meta: async (route): Promise<MetaTag[]> => {
      const summary = (await post(route))?.attributes.summary;
      return summary ? [{ name: 'description', content: summary }] : [];
    },
  };
}
