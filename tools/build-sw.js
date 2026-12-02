const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const www = path.join(root, "www");

function walk(directory, prefix = "") {
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return walk(path.join(directory, entry.name), relative);
      if (entry.name === "sw.js" || entry.name === "_gallery.html") return [];
      return [`./${relative}`];
    });
}

const files = ["./", ...walk(www)];
const uniqueFiles = [...new Set(files)];

const source = `const CACHE_NAME = "memory-express-v1";
const GAME_FILES = [
${uniqueFiles.map((file) => `  "${file}"`).join(",\n")}
];

async function cacheGame() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(GAME_FILES);
}

self.addEventListener("install", (event) => {
  event.waitUntil(cacheGame().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith("memory-express-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== location.origin) return;

  // New page loads try the network first so updates arrive, then fall back offline.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    }).catch(() => caches.match("./index.html"))
  );
});
`;

fs.writeFileSync(path.join(www, "sw.js"), source);
console.log(`Offline cache lists ${uniqueFiles.length} files.`);
