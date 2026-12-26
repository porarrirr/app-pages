// Copy the built pages to the repository root, which GitHub Pages serves.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const root = process.argv[2] ?? fileURLToPath(new URL('../../', import.meta.url));

fs.rmSync(`${root}/_astro`, { recursive: true, force: true });
fs.cpSync(dist, root, { recursive: true });
