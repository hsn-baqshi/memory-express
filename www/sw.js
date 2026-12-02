const CACHE_NAME = "memory-express-v1";
const GAME_FILES = [
  "./",
  "./assets/.keep",
  "./assets/app-icon.png",
  "./assets/apple-touch-icon.png",
  "./assets/audio/correct-0.mp3",
  "./assets/audio/correct-1.mp3",
  "./assets/audio/correct-2.mp3",
  "./assets/audio/correct-3.mp3",
  "./assets/audio/finale.mp3",
  "./assets/audio/hint-missing.mp3",
  "./assets/audio/hint-pack.mp3",
  "./assets/audio/hint-pairs.mp3",
  "./assets/audio/hint-seats.mp3",
  "./assets/audio/hint-trail.mp3",
  "./assets/audio/how.mp3",
  "./assets/audio/m-missing.mp3",
  "./assets/audio/m-pack.mp3",
  "./assets/audio/m-pairs.mp3",
  "./assets/audio/m-seats.mp3",
  "./assets/audio/m-trail.mp3",
  "./assets/audio/reward.mp3",
  "./assets/audio/stop-butterfly-bend.mp3",
  "./assets/audio/stop-comet-carousel.mp3",
  "./assets/audio/stop-coral-carousel.mp3",
  "./assets/audio/stop-crescent-cove.mp3",
  "./assets/audio/stop-crown-courtyard.mp3",
  "./assets/audio/stop-daisy-dell.mp3",
  "./assets/audio/stop-dreamflower-field.mp3",
  "./assets/audio/stop-friendship-fountain.mp3",
  "./assets/audio/stop-glowberry-gate.mp3",
  "./assets/audio/stop-lantern-lane.mp3",
  "./assets/audio/stop-mermaids-mirror.mp3",
  "./assets/audio/stop-mushroom-circle.mp3",
  "./assets/audio/stop-pearl-pier.mp3",
  "./assets/audio/stop-rainbow-throne.mp3",
  "./assets/audio/stop-rosebud-platform.mp3",
  "./assets/audio/stop-royal-carousel.mp3",
  "./assets/audio/stop-seafoam-steps.mp3",
  "./assets/audio/stop-starfall-path.mp3",
  "./assets/audio/stop-tulip-terrace.mp3",
  "./assets/audio/stop-whispering-woods.mp3",
  "./assets/audio/story-butterfly-bend.mp3",
  "./assets/audio/story-comet-carousel.mp3",
  "./assets/audio/story-coral-carousel.mp3",
  "./assets/audio/story-crescent-cove.mp3",
  "./assets/audio/story-crown-courtyard.mp3",
  "./assets/audio/story-daisy-dell.mp3",
  "./assets/audio/story-dreamflower-field.mp3",
  "./assets/audio/story-friendship-fountain.mp3",
  "./assets/audio/story-glowberry-gate.mp3",
  "./assets/audio/story-lantern-lane.mp3",
  "./assets/audio/story-mermaids-mirror.mp3",
  "./assets/audio/story-mushroom-circle.mp3",
  "./assets/audio/story-pearl-pier.mp3",
  "./assets/audio/story-rainbow-throne.mp3",
  "./assets/audio/story-rosebud-platform.mp3",
  "./assets/audio/story-royal-carousel.mp3",
  "./assets/audio/story-seafoam-steps.mp3",
  "./assets/audio/story-starfall-path.mp3",
  "./assets/audio/story-tulip-terrace.mp3",
  "./assets/audio/story-whispering-woods.mp3",
  "./assets/audio/try-0.mp3",
  "./assets/audio/try-1.mp3",
  "./assets/audio/welcome.mp3",
  "./assets/audio/word-bunny.mp3",
  "./assets/audio/word-butterfly.mp3",
  "./assets/audio/word-carousel.mp3",
  "./assets/audio/word-comet.mp3",
  "./assets/audio/word-crown.mp3",
  "./assets/audio/word-daisy.mp3",
  "./assets/audio/word-dreamflower.mp3",
  "./assets/audio/word-duckling.mp3",
  "./assets/audio/word-fawn.mp3",
  "./assets/audio/word-firefly.mp3",
  "./assets/audio/word-fountain.mp3",
  "./assets/audio/word-fox.mp3",
  "./assets/audio/word-kitten.mp3",
  "./assets/audio/word-lantern.mp3",
  "./assets/audio/word-moon.mp3",
  "./assets/audio/word-mushroom.mp3",
  "./assets/audio/word-owl.mp3",
  "./assets/audio/word-panda.mp3",
  "./assets/audio/word-pearl.mp3",
  "./assets/audio/word-poppy.mp3",
  "./assets/audio/word-puppy.mp3",
  "./assets/audio/word-rainbow.mp3",
  "./assets/audio/word-rose.mp3",
  "./assets/audio/word-shell.mp3",
  "./assets/audio/word-star.mp3",
  "./assets/audio/word-starfish.mp3",
  "./assets/audio/word-tulip.mp3",
  "./assets/audio/word-wave.mp3",
  "./assets/bg-castle.png",
  "./assets/bg-depot.png",
  "./assets/bg-firefly.png",
  "./assets/bg-petal.png",
  "./assets/bg-shell.png",
  "./assets/bg-starlight.png",
  "./assets/favicon.png",
  "./assets/friend-bunny.png",
  "./assets/friend-duckling.png",
  "./assets/friend-fawn.png",
  "./assets/friend-fox.png",
  "./assets/friend-kitten.png",
  "./assets/friend-owl.png",
  "./assets/friend-panda.png",
  "./assets/friend-princess.png",
  "./assets/friend-puppy.png",
  "./assets/icon.png",
  "./assets/memory-train.png",
  "./assets/pip-conductor.png",
  "./assets/words/butterfly.png",
  "./assets/words/carousel.png",
  "./assets/words/comet.png",
  "./assets/words/crown.png",
  "./assets/words/daisy.png",
  "./assets/words/dreamflower.png",
  "./assets/words/firefly.png",
  "./assets/words/fountain.png",
  "./assets/words/lantern.png",
  "./assets/words/moon.png",
  "./assets/words/mushroom.png",
  "./assets/words/owl.png",
  "./assets/words/pearl.png",
  "./assets/words/rainbow.png",
  "./assets/words/rose.png",
  "./assets/words/shell.png",
  "./assets/words/star.png",
  "./assets/words/starfish.png",
  "./assets/words/tulip.png",
  "./assets/words/wave.png",
  "./css/style.css",
  "./index.html",
  "./js/audio.js",
  "./js/main.js",
  "./manifest.webmanifest",
  "./narration.json"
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
