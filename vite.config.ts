/// <reference types="vitest" />

import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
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

const mediaDir = join(contentDir, 'media');

const mediaTypes: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
};

/** All files under content/media/, as paths relative to it. */
function listMediaFiles(dir = mediaDir): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return listMediaFiles(full);
    return [normalizePath(relative(mediaDir, full))];
  });
}

/**
 * Serves content/media/ (from the blog-posts repo) at /media/, the way public/
 * files are served: from disk in dev, copied into the client build otherwise.
 */
function contentMedia(): Plugin {
  return {
    name: 'content-media',
    configureServer(server) {
      server.middlewares.use('/media', (req, res, next) => {
        const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
        const file = resolve(mediaDir, '.' + path);
        if (!file.startsWith(mediaDir + sep) || !existsSync(file) || !statSync(file).isFile()) {
          return next();
        }
        res.setHeader(
          'Content-Type',
          mediaTypes[extname(file).toLowerCase()] ?? 'application/octet-stream',
        );
        createReadStream(file).pipe(res);
      });
    },
    generateBundle() {
      // Only the browser build; the SSR build's output is not served.
      if (this.environment.config.build.ssr) return;
      for (const rel of listMediaFiles()) {
        this.emitFile({
          type: 'asset',
          fileName: `media/${rel}`,
          source: readFileSync(join(mediaDir, rel)),
        });
      }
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
      contentMedia(),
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
