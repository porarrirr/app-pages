// Images, scripts and dictionaries stay at their published paths in the repository.
// This serves them during development without copying them into the Astro project.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPES = {
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

export function repositoryAssets() {
  return {
    name: 'repository-assets',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = decodeURIComponent(request.url.split('?')[0]).replace(/^\/app-pages\//, '/');
        const file = path.join(ROOT, pathname);
        const type = TYPES[path.extname(file)];
        const inside = file.startsWith(ROOT) && !file.startsWith(path.join(ROOT, 'website'));
        if (!type || !inside || !fs.existsSync(file)) return next();
        response.setHeader('Content-Type', type);
        fs.createReadStream(file).pipe(response);
      });
    },
  };
}
