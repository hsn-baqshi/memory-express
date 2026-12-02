const { test, expect } = require("@playwright/test");

const MECHANIC_STOPS = {
  trail: "glowberry-gate",
  seats: "lantern-lane",
  pairs: "mushroom-circle",
  missing: "whispering-woods",
  pack: "rosebud-platform",
};

async function boot(page) {
  await page.goto("/?fast=1", { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => Boolean(window.MemoryExpressDebug));
  await expect(page.locator("#home-screen")).toBeVisible();
}

async function openJourney(page) {
  await page.locator("#start-button").click();
  await expect(page.locator("#journey-screen")).toBeVisible();
  await expect(page.locator(".station")).toHaveCount(20);
}

async function openStop(page, id, round) {
  await page.evaluate(({ id, round }) => window.MemoryExpressDebug.openStop(id, round), { id, round });
  await expect(page.locator("#game-screen")).toBeVisible();
  await page.waitForFunction(() => ["study", "watch", "answer"].includes(window.MemoryExpressDebug.phase));
}

async function readyForAnswer(page) {
  const phase = await page.evaluate(() => window.MemoryExpressDebug.phase);
  if (phase === "study") {
    await page.locator("#ready-button").click();
  }
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
}

async function solveRound(page) {
  const info = await page.evaluate(() => window.MemoryExpressDebug.round);
  if (!info) throw new Error("No active round");
  const phase = await page.evaluate(() => window.MemoryExpressDebug.phase);
  if (phase === "trail" || phase === "watch") {
    await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
  } else if (phase === "study") {
    await page.locator("#ready-button").click();
    await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
  }

  if (info.mechanic === "trail") {
    for (const index of info.sequence) {
      await page.locator(`#game-stage .trail-node .animal-token[data-index="${index}"]`).click();
    }
  } else if (info.mechanic === "seats") {
    for (const friend of info.order) {
      await page.locator(`#game-stage .tray .animal-token[data-friend="${friend}"]`).click();
    }
  } else if (info.mechanic === "pairs") {
    for (const pair of info.pairs) {
      for (const friend of pair) {
        await page.locator(`#game-stage .option-grid .animal-token[data-friend="${friend}"]`).click();
      }
    }
  } else if (info.mechanic === "missing") {
    await page.locator(`#game-stage .option-grid .animal-token[data-friend="${info.missingFriend}"]`).click();
  } else if (info.mechanic === "pack") {
    for (const friend of info.packed) {
      await page.locator(`#game-stage .option-grid .animal-token[data-friend="${friend}"]`).click();
    }
  } else {
    throw new Error(`Unknown mechanic ${info.mechanic}`);
  }
  await expect(page.locator("#reward")).toBeVisible({ timeout: 15000 });
}

async function advanceReward(page) {
  await page.locator("#reward-next").click();
  await page.waitForTimeout(120);
  await page.waitForFunction(() => {
    const finale = document.querySelector("#finale");
    if (finale && !finale.hidden) return true;
    const game = document.querySelector("#game-screen");
    const reward = document.querySelector("#reward");
    return game && !game.hidden && reward.hidden && ["study", "watch"].includes(window.MemoryExpressDebug.phase);
  }, null, { timeout: 30000 });
}

async function completeCurrentStop(page) {
  for (let round = 0; round < 3; round += 1) {
    await solveRound(page);
    if (round < 2) await advanceReward(page);
  }
}

test("the dream line shows five worlds, twenty stops and nine friends", async ({ page }) => {
  await boot(page);
  await expect(page).toHaveTitle("Princess Poppy's Memory Express");
  await expect(page.locator("#home-friends .home-friend")).toHaveCount(9);
  await openJourney(page);
  await expect(page.locator(".world-group")).toHaveCount(5);
  await expect(page.locator(".station .station-progress i")).toHaveCount(60);
  await expect(page.locator("#journey-count")).toHaveText("0");
  await expect(page.locator("#friend-shelf .friend-chip")).toHaveCount(9);
  await expect(page.locator("#friend-shelf .friend-chip.locked")).toHaveCount(8);
});

test("every study scene teaches a spoken English word", async ({ page }) => {
  await boot(page);
  const stops = ["lantern-lane", "mushroom-circle", "whispering-woods", "rosebud-platform"];
  for (const id of stops) {
    await openStop(page, id, 0);
    await page.waitForFunction(() => window.MemoryExpressDebug.phase === "study");
    await page.locator("#game-stage .animal-token").first().click();
    await expect(page.locator("#word-card")).toBeVisible();
    await expect(page.locator("#word-name")).not.toBeEmpty();
    await expect(page.locator("#word-image")).toHaveJSProperty("complete", true);
    await page.evaluate(() => { document.querySelector("#word-card").hidden = true; });
    await page.locator("#home-button").click();
    await expect(page.locator("#journey-screen")).toBeVisible();
  }
});

test("all five memory mechanics can be completed", async ({ page }) => {
  await boot(page);
  for (const [mechanic, id] of Object.entries(MECHANIC_STOPS)) {
    await openStop(page, id, 0);
    await expect(page.locator("#game-screen")).toHaveAttribute("data-mechanic", mechanic);
    await solveRound(page);
    await expect(page.locator("#reward-title")).not.toBeEmpty();
    await page.locator("#reward-map").click();
    await expect(page.locator("#journey-screen")).toBeVisible();
  }
});

test("a wrong tap lets the child watch again and retry", async ({ page }) => {
  await boot(page);
  await openStop(page, "glowberry-gate", 0);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
  const info = await page.evaluate(() => window.MemoryExpressDebug.round);
  const wrong = [...Array(info.tokens.length).keys()].find((index) => index !== info.sequence[0]);
  await page.locator(`#game-stage .trail-node .animal-token[data-index="${wrong}"]`).click();
  await page.waitForFunction(() => ["watch", "answer"].includes(window.MemoryExpressDebug.phase));
  await expect(page.locator("#reward")).toBeHidden();
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
  await solveRound(page);
  await expect(page.locator("#reward")).toBeVisible();
});

test("a completed stop lights the world and unlocks its narrated story", async ({ page }) => {
  await boot(page);
  await openStop(page, "glowberry-gate", 0);
  await completeCurrentStop(page);
  await expect(page.locator("#reward-kicker")).toContainText("A new lantern is glowing");
  await expect(page.locator("#lantern-count")).toHaveText("1");
  await expect(page.locator(".flying-lantern.lit")).toHaveCount(1);
  await expect(page.locator('.world-friend[data-friend="owl"].shown')).toHaveCount(1);
  await expect(page.locator(".garden-bloom.bloomed")).not.toHaveCount(0);

  await page.locator('#reward-story [data-story="glowberry-gate"]').click();
  await expect(page.locator("#story-viewer")).toBeVisible();
  await expect(page.locator("#story-title")).toHaveText("The Firefly Lantern");
  await expect(page.locator("#story-text")).toContainText("firefly");
  await expect(page.locator("#story-words .story-word")).toHaveCount(2);
  await expect(page.locator("#story-art img")).toHaveCount(2);
  await expect(page.locator("#story-art img").first()).toHaveJSProperty("naturalWidth", 1024);
  await page.locator("#story-close").click();

  await page.locator("#reward-map").click();
  await expect(page.locator("#journey-screen")).toBeVisible();
  await expect(page.locator('.station[data-stop="glowberry-gate"]')).toHaveClass(/complete/);
});

test("the complete journey unlocks all twenty stories and the Rainbow Castle", async ({ page }) => {
  test.setTimeout(300000);
  await boot(page);
  await openJourney(page);
  await page.locator(".station").first().click();
  await page.waitForFunction(() => ["study", "watch"].includes(window.MemoryExpressDebug.phase));

  let rounds = 0;
  while (rounds < 64) {
    if (await page.locator("#finale").isVisible()) break;
    await solveRound(page);
    rounds += 1;
    await advanceReward(page);
  }

  await expect(page.locator("#finale")).toBeVisible();
  await expect(page.locator("#finale-title")).toHaveText("Royal Memory Keeper");
  await expect(page.locator("#lantern-count")).toHaveText("20");
  const save = await page.evaluate(() => window.MemoryExpressDebug.save);
  expect(save.stories).toHaveLength(20);
  expect(Object.values(save.rounds).filter((count) => count >= 3)).toHaveLength(20);

  await page.locator("#finale-book").click();
  await expect(page.locator("#album-screen")).toBeVisible();
  await expect(page.locator("#album-grid .album-page")).toHaveCount(20);
  await expect(page.locator("#album-grid .album-page.locked")).toHaveCount(0);
  await page.locator("#album-grid .album-page").first().click();
  await expect(page.locator("#story-viewer")).toBeVisible();
  await expect(page.locator("#story-title")).not.toBeEmpty();
});

test("progress survives a reload", async ({ page }) => {
  await boot(page);
  await openStop(page, "lantern-lane", 0);
  await solveRound(page);
  await page.locator("#reward-map").click();
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => Boolean(window.MemoryExpressDebug));
  let save = await page.evaluate(() => window.MemoryExpressDebug.save);
  expect(save.rounds["lantern-lane"]).toBe(1);

  await openJourney(page);
  const done = page.locator('.station[data-stop="lantern-lane"] .station-progress i.done');
  await expect(done).toHaveCount(1);
});

for (const layout of [
  { name: "phone portrait", width: 390, height: 844 },
  { name: "short landscape tablet", width: 820, height: 420 },
]) {
  test(`every touch target stays reachable on a ${layout.name}`, async ({ page }) => {
    await page.setViewportSize({ width: layout.width, height: layout.height });
    await boot(page);
    const checks = [
      ["dreamflower-field", 2],
      ["crescent-cove", 2],
      ["friendship-fountain", 2],
    ];
    for (const [id, round] of checks) {
      await openStop(page, id, round);
      const phase = await page.evaluate(() => window.MemoryExpressDebug.phase);
      if (phase === "study") await page.locator("#ready-button").click();
      await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
      const boxes = await page.locator("#game-stage .animal-token.choice").evaluateAll((nodes) => nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
      }));
      expect(boxes.length).toBeGreaterThan(0);
      for (const box of boxes) {
        expect(box.width).toBeGreaterThanOrEqual(38);
        expect(box.height).toBeGreaterThanOrEqual(38);
        expect(box.left).toBeGreaterThanOrEqual(-1);
        expect(box.right).toBeLessThanOrEqual(layout.width + 1);
        expect(box.top).toBeGreaterThanOrEqual(-1);
        expect(box.bottom).toBeLessThanOrEqual(layout.height + 1);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(2);
      await page.locator("#home-button").click();
      await expect(page.locator("#journey-screen")).toBeVisible();
    }
  });
}

test("all art and narration assets load", async ({ page, request }) => {
  await boot(page);
  const narration = await (await request.get("/narration.json")).json();
  const clipKeys = Object.keys(narration);
  expect(clipKeys.length).toBeGreaterThanOrEqual(88);
  const words = ["firefly", "lantern", "mushroom", "owl", "rose", "tulip", "daisy", "butterfly", "shell", "pearl", "starfish", "wave", "star", "moon", "comet", "dreamflower", "crown", "carousel", "fountain", "rainbow"];
  const paths = [
    ...Object.values(narration),
    ...words.map((word) => `assets/words/${word}.png`),
    ...["bg-depot", "bg-firefly", "bg-petal", "bg-shell", "bg-starlight", "bg-castle", "app-icon", "icon", "apple-touch-icon"].map((name) => `assets/${name}.png`),
    ...["bunny", "fox", "panda", "fawn", "duckling", "kitten", "puppy", "owl"].map((friend) => `assets/friend-${friend}.png`),
    "assets/friend-princess.png",
    "assets/memory-train.png",
    "assets/pip-conductor.png",
  ];
  const missing = [];
  for (const path of paths) {
    const response = await request.get(path);
    if (!response.ok()) missing.push(`${response.status()} ${path}`);
  }
  expect(missing).toEqual([]);
});

test("the whole game reloads offline", async ({ page, context }) => {
  await boot(page);
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration && registration.active && registration.active.state === "activated";
  }, null, { timeout: 90000 });
  const cached = await page.evaluate(async () => {
    const cache = await caches.open("memory-express-v1");
    return (await cache.keys()).length;
  });
  expect(cached).toBeGreaterThanOrEqual(120);

  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle("Princess Poppy's Memory Express");
  await expect(page.locator("#home-screen")).toBeVisible();
  await page.locator("#start-button").click();
  await expect(page.locator(".station")).toHaveCount(20);
  await context.setOffline(false);
});

test("Memory Garden and Secret Palace caches are preserved", async ({ page, context }) => {
  await boot(page);
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration && registration.active && registration.active.state === "activated";
  }, null, { timeout: 90000 });

  await page.evaluate(async () => {
    const garden = await caches.open("memory-garden-v1");
    await garden.put(new Request("/garden-marker"), new Response("garden"));
    const palace = await caches.open("secret-palace-v1");
    await palace.put(new Request("/palace-marker"), new Response("palace"));
  });

  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) await registration.unregister();
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration && registration.active && registration.active.state === "activated";
  }, null, { timeout: 90000 });

  const preserved = await page.evaluate(async () => {
    const garden = await caches.open("memory-garden-v1");
    const palace = await caches.open("secret-palace-v1");
    return {
      garden: Boolean(await garden.match(new Request("/garden-marker"))),
      palace: Boolean(await palace.match(new Request("/palace-marker"))),
      express: Boolean(await caches.match("./index.html")),
    };
  });
  expect(preserved.garden).toBe(true);
  expect(preserved.palace).toBe(true);
  expect(preserved.express).toBe(true);
});
