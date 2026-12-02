const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");
const fs = require("fs");

const BASE = "http://127.0.0.1:8130/";
const FIRST_12 = [
  "glowberry-gate", "lantern-lane", "mushroom-circle", "whispering-woods",
  "rosebud-platform", "tulip-terrace", "daisy-dell", "butterfly-bend",
  "pearl-pier", "coral-carousel", "seafoam-steps", "mermaids-mirror",
];
const ALL_20 = [
  ...FIRST_12, "starfall-path", "comet-carousel", "crescent-cove", "dreamflower-field",
  "crown-courtyard", "royal-carousel", "friendship-fountain", "rainbow-throne",
];

(async () => {
  fs.mkdirSync("store-assets/screenshots", { recursive: true });
  for (const file of fs.readdirSync("store-assets/screenshots")) {
    if (file.endsWith(".png")) fs.unlinkSync(`store-assets/screenshots/${file}`);
  }

  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  });
  const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });

  const shot = async (name) => {
    await page.screenshot({ path: `store-assets/screenshots/${name}.png`, animations: "disabled" });
  };
  const openStop = async (id, round) => {
    await page.evaluate(({ id, round }) => window.MemoryExpressDebug.openStop(id, round), { id, round });
    await page.waitForFunction(() => ["study", "watch", "answer"].includes(window.MemoryExpressDebug.phase));
    await page.waitForTimeout(350);
  };
  const ready = async () => {
    const phase = await page.evaluate(() => window.MemoryExpressDebug.phase);
    if (phase === "study") await page.locator("#ready-button").click();
    await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer");
    await page.waitForTimeout(450);
  };
  const solve = async () => {
    const info = await page.evaluate(() => window.MemoryExpressDebug.round);
    if (info.mechanic === "trail") {
      for (const index of info.sequence) {
        await page.locator(`#game-stage .trail-node .animal-token[data-index="${index}"]`).click();
      }
    } else if (info.mechanic === "seats") {
      for (const friend of info.order) await page.locator(`#game-stage .tray .animal-token[data-friend="${friend}"]`).click();
    } else if (info.mechanic === "pairs") {
      for (const pair of info.pairs) {
        for (const friend of pair) await page.locator(`#game-stage .option-grid .animal-token[data-friend="${friend}"]`).click();
      }
    } else if (info.mechanic === "missing") {
      await page.locator(`#game-stage .option-grid .animal-token[data-friend="${info.missingFriend}"]`).click();
    } else if (info.mechanic === "pack") {
      for (const friend of info.packed) await page.locator(`#game-stage .option-grid .animal-token[data-friend="${friend}"]`).click();
    }
    await page.locator("#reward").waitFor({ state: "visible" });
    await page.waitForTimeout(650);
  };
  const seed = async (rounds, stories, world) => {
    await page.evaluate(({ rounds, stories, world }) => {
      const data = { version: 1, rounds: {}, stories: [], world };
      for (const id of rounds) data.rounds[id] = 3;
      data.stories = stories;
      localStorage.setItem("poppy-memory-express-v1", JSON.stringify(data));
    }, { rounds, stories, world });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() => Boolean(window.MemoryExpressDebug));
  };

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("poppy-sound", "off");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => Boolean(window.MemoryExpressDebug));
  await page.waitForTimeout(450);
  await shot("final-01-home");

  await page.locator("#start-button").click();
  await page.waitForTimeout(400);
  await shot("final-02-journey");

  await openStop("glowberry-gate", 0);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer", null, { timeout: 20000 });
  await page.waitForTimeout(450);
  await shot("final-03-memory-trail");
  await solve();
  await shot("final-04-round-reward");
  await page.locator("#reward-map").click();

  await openStop("lantern-lane", 0);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "study");
  await page.waitForTimeout(350);
  await shot("final-05-parade-seats");
  await ready();
  await shot("final-06-parade-answer");

  await openStop("mushroom-circle", 0);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "study");
  await page.waitForTimeout(350);
  await shot("final-07-best-friends");

  await openStop("whispering-woods", 0);
  await ready();
  await shot("final-08-who-is-missing");

  await openStop("rosebud-platform", 0);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "study");
  await page.waitForTimeout(350);
  await shot("final-09-pack-the-train");
  await ready();
  await shot("final-10-pack-answer");

  await seed(["glowberry-gate", "glowberry-gate"], ["glowberry-gate"], 0);
  await openStop("glowberry-gate", 2);
  await ready();
  await solve();
  await page.waitForTimeout(700);
  await shot("final-11-stop-reward");
  await page.locator('#reward-story [data-story="glowberry-gate"]').click();
  await page.waitForTimeout(750);
  await shot("final-12-english-story");
  assert.equal(await page.locator("#story-viewer").isVisible(), true);
  await page.locator("#story-close").click();

  await seed(FIRST_12, FIRST_12, 2);
  await page.evaluate(() => window.MemoryExpressDebug.openAlbum("home"));
  await page.waitForTimeout(500);
  await shot("final-13-memory-book");
  await page.locator("#album-grid .album-page:not(.locked)").first().click();
  await page.waitForTimeout(600);
  await shot("final-14-story-from-book");
  await page.locator("#story-close").click();

  await seed(ALL_20, ALL_20, 4);
  await page.evaluate(() => window.MemoryExpressDebug.showFinale());
  await page.waitForTimeout(900);
  await shot("final-15-rainbow-kingdom");
  assert.equal(await page.locator("#finale").isVisible(), true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("poppy-sound", "off");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => Boolean(window.MemoryExpressDebug));
  await page.waitForTimeout(400);
  await shot("final-16-home-phone");
  await page.locator("#start-button").click();
  await page.waitForTimeout(350);
  await shot("final-17-journey-phone");
  await openStop("dreamflower-field", 2);
  await page.waitForFunction(() => window.MemoryExpressDebug.phase === "answer", null, { timeout: 20000 });
  await page.waitForTimeout(350);
  await shot("final-18-trail-phone");

  await page.setViewportSize({ width: 820, height: 420 });
  await openStop("crescent-cove", 2);
  await ready();
  await shot("final-19-pack-landscape");

  await page.setViewportSize({ width: 390, height: 844 });
  await seed(["glowberry-gate", "lantern-lane", "mushroom-circle"], ["glowberry-gate", "lantern-lane", "mushroom-circle"], 0);
  await page.evaluate(() => window.MemoryExpressDebug.openAlbum("home"));
  await page.waitForTimeout(450);
  await shot("final-20-memory-book-phone");
  await page.locator("#album-grid .album-page:not(.locked)").first().click();
  await page.waitForTimeout(650);
  await shot("final-21-story-phone");

  assert.deepEqual(errors, []);
  console.log("21 normal-speed visual QA captures saved; no browser errors.");
  await browser.close();
})().catch((error) => { console.error(error); process.exit(1); });
