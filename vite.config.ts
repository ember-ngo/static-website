/// <reference types="vitest" />

import { readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { defineConfig, normalizePath, type Plugin } from 'vite';
import analog from '@analogjs/platform';
import angular from '@analogjs/vite-plugin-angular';
import nitro from '@analogjs/vite-plugin-nitro';

import viteTsConfigPaths from 'vite-tsconfig-paths';

const contentDir = resolve(import.meta.dirname, 'content');

/** All Markdown files under content/, as paths relative to it. */
function listContentFiles(dir = contentDir): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return listContentFiles(full);
    return entry.endsWith('.md') ? [normalizePath(relative(contentDir, full))] : [];
  });
}

/** content/b/welcome.md -> /b/welcome, content/u/ali/x.md -> /u/ali/x */
function fileToRoute(relPath: string): string {
  return '/' + relPath.replace(/\.md$/, '');
}

/** Every route to prerender: home, about, 404, user indexes and every post. */
function prerenderRoutes(): string[] {
  const users = readdirSync(join(contentDir, 'u')).filter((name) =>
    statSync(join(contentDir, 'u', name)).isDirectory(),
  );
  return [
    '/',
    '/404',
    ...users.map((user) => `/u/${user}`),
    ...listContentFiles().map(fileToRoute),
  ];
}

/**
 * Rewrites relative links to Markdown files (e.g. `../../b/welcome.md`) into
 * live URLs (`/b/welcome`). Runs on the compiled content modules that Analog
 * produces from each .md file, so it applies to both prerendered HTML and
 * client-side navigation.
 */
function contentLinks(): Plugin {
  return {
    name: 'content-md-links',
    enforce: 'post',
    transform(code, id) {
      if (!id.includes('analog-content-file=true')) return;
      const file = normalizePath(id.split('?')[0]);
      if (!file.startsWith(normalizePath(contentDir) + '/')) return;
      const fileDir = dirname(file);
      // Hrefs live inside a JSON string, so quotes are escaped: href=\"...\"
      const rewritten = code.replace(
        /href=\\"([^"\\]+?\.md)(#[^"\\]*)?\\"/g,
        (match, target: string, hash = '') => {
          if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(target)) return match; // external
          const abs = target.startsWith('/')
            ? join(contentDir, target)
            : resolve(fileDir, decodeURI(target));
          const rel = normalizePath(relative(contentDir, abs));
          if (rel.startsWith('..')) return match;
          return `href=\\"${encodeURI(fileToRoute(rel))}${hash}\\"`;
        },
      );
      return rewritten === code ? undefined : { code: rewritten, map: null };
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    root: import.meta.dirname,
    cacheDir: './node_modules/.vite',
    build: {
      outDir: './dist/./client',
      reportCompressedSize: true,
      target: ['es2020'],
    },
    plugins: [
      analog({
        ssr: true,
        static: true,
        additionalContentDirs: ['/content'],
        content: {
          highlighter: 'prism',
        },
        prerender: {
          routes: async () => prerenderRoutes(),
        },
      }),
      angular({ inlineStylesExtension: 'scss' }),
      nitro({
        // Write /b/welcome as b/welcome.html rather than b/welcome/index.html,
        // so Cloudflare serves /b/welcome directly (no trailing-slash redirect).
        prerender: { autoSubfolderIndex: false },
      }),
      contentLinks(),
      viteTsConfigPaths(),
    ],
    server: {
      fs: {
        allow: ['.'],
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/test-setup.ts'],
      include: ['**/*.spec.ts'],
      reporters: ['default'],
    },
    define: {
      'import.meta.vitest': mode !== 'production',
    },
  };
});
