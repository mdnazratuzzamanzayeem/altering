import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, runnerImport} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Writes one HTML file per route with its own title, description and
      // share image, so link previews work without running JavaScript.
      {
        name: 'prerender-route-meta',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const load = async <T>(file: string) =>
            (await runnerImport<T>(path.resolve(__dirname, file), {configFile: false, logLevel: 'error'}))
              .module;
          const {ESSAYS, CATEGORY_META} = await load<typeof import('./src/data/essays')>('src/data/essays.ts');
          const {getRouteMeta, SITE_URL} =
            await load<typeof import('./src/data/routeMeta')>('src/data/routeMeta.ts');
          const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
          const escape = (v: string) =>
            v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

          const routes = [
            '/', '/journal', '/about', '/contact', '/privacy', '/terms',
            ...Object.keys(CATEGORY_META).map((c) => `/topics/${c}`),
            ...ESSAYS.map((e) => `/essays/${e.slug}`),
          ];

          for (const route of routes) {
            const essay = ESSAYS.find((e) => route === `/essays/${e.slug}`);
            const {title, description} = getRouteMeta(route, essay);
            const url = SITE_URL + route;
            const setMeta = (html: string, key: string, value: string) =>
              html.replace(
                new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`),
                (_, a, b) => a + escape(value) + b,
              );
            let html = template
              .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)}</title>`)
              .replace(/(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => a + url + b);
            for (const key of ['description', 'og:description', 'twitter:description']) {
              html = setMeta(html, key, description);
            }
            for (const key of ['og:title', 'twitter:title']) html = setMeta(html, key, title);
            html = setMeta(html, 'og:url', url);
            if (essay) {
              html = setMeta(html, 'og:type', 'article');
              html = setMeta(html, 'og:image', `${SITE_URL}/og/${essay.slug}.jpg`);
            }
            const file = path.join(distDir, route === '/' ? 'index.html' : `${route.slice(1)}.html`);
            fs.mkdirSync(path.dirname(file), {recursive: true});
            fs.writeFileSync(file, html);
          }

          const sitemap = routes.map((r) => `  <url><loc>${SITE_URL}${r}</loc></url>`).join('\n');
          fs.writeFileSync(
            path.join(distDir, 'sitemap.xml'),
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`,
          );
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
    },
  };
});
