import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = 'dist';

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  }));
  return files.flat();
}

const files = (await filesIn(root)).filter((file) => file !== join(root, 'sw.js')).sort();
if (!files.includes(join(root, 'index.html'))) throw new Error('Build output is missing dist/index.html');

const hash = createHash('sha256');
for (const file of files) {
  hash.update(relative(root, file));
  hash.update(await readFile(file));
}
const version = hash.digest('hex').slice(0, 16);
const urls = files.map((file) => `./${relative(root, file).split(sep).join('/')}`);

await writeFile(join(root, 'sw.js'), `
const VERSION = ${JSON.stringify(version)};
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const CACHE_PREFIX = 'bingo-helper:' + SCOPE_PATH + ':';
const CACHE_NAME = CACHE_PREFIX + VERSION;
const PRECACHE = ${JSON.stringify(urls)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE_PATH)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Static build assets are identical across Origin headers.
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    if (request.mode === 'navigate') return (await cache.match(new URL('./index.html', self.registration.scope), { ignoreVary: true })) || Response.error();
    return fetch(request);
  })());
});
`);

console.log(`Generated dist/sw.js (${files.length} precached files, ${version})`);
