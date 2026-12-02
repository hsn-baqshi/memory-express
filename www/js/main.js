"use strict";
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
  const FAST = new URLSearchParams(location.search).has("fast");
  const wait = (milliseconds) => sleep(FAST ? Math.min(60, milliseconds) : milliseconds);
  const SAVE_KEY = "poppy-memory-express-v1";
  const STORAGE_SOUND = "poppy-sound";
  const ROUNDS_PER_STOP = 3;

  const svgIcon = (name, viewBox) => `<svg viewBox="${viewBox}"><use href="#i-${name}"></use></svg>`;

  /* ---------- Cast and words ---------- */
  const FRIENDS = [
    { id: "bunny", name: "Bunny", img: "friend-bunny.png", phrase: "a soft little bunny" },
    { id: "fox", name: "Fox", img: "friend-fox.png", phrase: "a clever little fox" },
    { id: "panda", name: "Panda", img: "friend-panda.png", phrase: "a cuddly baby panda" },
    { id: "fawn", name: "Fawn", img: "friend-fawn.png", phrase: "a gentle baby deer" },
    { id: "duckling", name: "Duckling", img: "friend-duckling.png", phrase: "a fluffy yellow duckling" },
    { id: "kitten", name: "Kitten", img: "friend-kitten.png", phrase: "a pretty little kitten" },
    { id: "puppy", name: "Puppy", img: "friend-puppy.png", phrase: "a happy little puppy" },
    { id: "owl", name: "Owl", img: "friend-owl.png", phrase: "a wise little owl" },
  ];
  const FRIEND_BY_ID = Object.fromEntries(FRIENDS.map((friend) => [friend.id, friend]));
  const FRIEND_IDS = FRIENDS.map((friend) => friend.id);
  const POPPY = { id: "poppy", name: "Poppy", img: "friend-princess.png", phrase: "Princess Poppy" };

  const WORD_DATA = {
    ...Object.fromEntries(FRIENDS.map((friend) => [friend.id, { word: friend.name.toLowerCase(), phrase: friend.phrase }])),
    poppy: { word: "Poppy", phrase: "Princess Poppy" },
    firefly: { word: "firefly", phrase: "a tiny glowing firefly" },
    lantern: { word: "lantern", phrase: "a warm golden lantern" },
    mushroom: { word: "mushroom", phrase: "a round little mushroom" },
    rose: { word: "rose", phrase: "a soft pink rose" },
    tulip: { word: "tulip", phrase: "a pretty pink tulip" },
    daisy: { word: "daisy", phrase: "a cheerful white daisy" },
    butterfly: { word: "butterfly", phrase: "a delicate butterfly" },
    shell: { word: "shell", phrase: "a pearly seashell" },
    pearl: { word: "pearl", phrase: "a shiny little pearl" },
    starfish: { word: "starfish", phrase: "a smiley starfish" },
    wave: { word: "wave", phrase: "a gentle little wave" },
    star: { word: "star", phrase: "a glowing little star" },
    moon: { word: "moon", phrase: "a sleepy crescent moon" },
    comet: { word: "comet", phrase: "a fast sparkling comet" },
    dreamflower: { word: "dreamflower", phrase: "a magical dreamflower" },
    crown: { word: "crown", phrase: "a golden princess crown" },
    carousel: { word: "carousel", phrase: "a spinning carousel" },
    fountain: { word: "fountain", phrase: "a sparkling fountain" },
    rainbow: { word: "rainbow", phrase: "a soft pastel rainbow" },
  };

  /* ---------- Worlds and stops ---------- */
  const WORLDS = [
    { id: "firefly", name: "Firefly Hollow", bg: "bg-firefly.png", accent: "#e0a94f" },
    { id: "petal", name: "Petal Station", bg: "bg-petal.png", accent: "#dc7fa8" },
    { id: "shell", name: "Shell Cove", bg: "bg-shell.png", accent: "#6fb3b8" },
    { id: "moon", name: "Moonbeam Meadow", bg: "bg-starlight.png", accent: "#8f84c9" },
    { id: "castle", name: "Rainbow Castle", bg: "bg-castle.png", accent: "#c98bb6" },
  ];

  const STOPS = [
    {
      id: "glowberry-gate", world: 0, name: "Glowberry Gate", mechanic: "trail", word: "firefly", friend: "owl",
      intro: "Glowberry Gate. Little fireflies are waking up in Firefly Hollow.",
      story: { title: "The Firefly Lantern", text: "Owl finds a tiny firefly at the gate. “Hello, little firefly!” The firefly lights the way home.", actors: ["owl", "firefly"] },
    },
    {
      id: "lantern-lane", world: 0, name: "Lantern Lane", mechanic: "seats", word: "lantern", friend: "bunny",
      intro: "Lantern Lane. Golden lanterns glow along the train line.",
      story: { title: "A Lantern for Pip", text: "Pip hangs a golden lantern on the train. Bunny and Fox can see the path. What a cosy ride!", actors: ["bunny", "lantern"] },
    },
    {
      id: "mushroom-circle", world: 0, name: "Mushroom Circle", mechanic: "pairs", word: "mushroom", friend: "panda",
      intro: "Mushroom Circle. The animals are having a picnic.",
      story: { title: "The Mushroom Picnic", text: "Panda and Fawn share a picnic by a big mushroom. “Yum!” says Panda. “Thank you!” says Fawn.", actors: ["panda", "fawn", "mushroom"] },
    },
    {
      id: "whispering-woods", world: 0, name: "Whispering Woods", mechanic: "missing", word: "owl", friend: "fawn",
      intro: "Whispering Woods. Someone is hiding among the trees.",
      story: { title: "Where Is Owl?", text: "The animals play hide-and-seek in the woods. Owl hides in a tall tree. Can you find Owl?", actors: ["fawn", "owl", "bunny"] },
    },
    {
      id: "rosebud-platform", world: 1, name: "Rosebud Platform", mechanic: "pack", word: "rose", friend: "puppy",
      intro: "Rosebud Platform. A sweet rose is blooming at Petal Station.",
      story: { title: "Poppy’s Rose", text: "Poppy picks one pink rose at the station. She gives it to Puppy. “For me?” says Puppy. “Yes!” says Poppy.", actors: ["poppy", "puppy", "rose"] },
    },
    {
      id: "tulip-terrace", world: 1, name: "Tulip Terrace", mechanic: "trail", word: "tulip", friend: "duckling",
      intro: "Tulip Terrace. Tulips are dancing in the morning breeze.",
      story: { title: "The Tulip Dance", text: "Duckling dances between the tulips. One, two, three little steps! The flowers dance too.", actors: ["duckling", "tulip"] },
    },
    {
      id: "daisy-dell", world: 1, name: "Daisy Dell", mechanic: "seats", word: "daisy", friend: "kitten",
      intro: "Daisy Dell. Daisy crowns for everyone!",
      story: { title: "Daisy Crowns", text: "Kitten and Bunny make daisy crowns. Kitten wears one. Bunny wears two!", actors: ["kitten", "bunny", "daisy"] },
    },
    {
      id: "butterfly-bend", world: 1, name: "Butterfly Bend", mechanic: "pairs", word: "butterfly", friend: "fox",
      intro: "Butterfly Bend. A butterfly is looking for a friend.",
      story: { title: "Butterfly Friends", text: "A butterfly lands on Fox’s nose. Fox giggles. “You are my butterfly friend!”", actors: ["fox", "butterfly"] },
    },
    {
      id: "pearl-pier", world: 2, name: "Pearl Pier", mechanic: "missing", word: "shell", friend: "duckling",
      intro: "Pearl Pier. Something shiny is waiting by the sea.",
      story: { title: "The Shell Surprise", text: "Duckling finds a pink shell by the sea. Inside is a tiny pearl. “A treasure!” she says.", actors: ["duckling", "shell", "pearl"] },
    },
    {
      id: "coral-carousel", world: 2, name: "Coral Carousel", mechanic: "pack", word: "pearl", friend: "panda",
      intro: "Coral Carousel. A pearl parade is about to begin.",
      story: { title: "The Pearl Parade", text: "Pip puts the pearl on a little cushion. All the animals come to see it. What a shiny parade!", actors: ["panda", "pearl"] },
    },
    {
      id: "seafoam-steps", world: 2, name: "Seafoam Steps", mechanic: "trail", word: "starfish", friend: "puppy",
      intro: "Seafoam Steps. Starfish is hopping on the stepping stones.",
      story: { title: "Starfish Steps", text: "Starfish shows Puppy the stepping stones. Hop, hop, hop! Puppy counts every one.", actors: ["puppy", "starfish"] },
    },
    {
      id: "mermaids-mirror", world: 2, name: "Mermaid’s Mirror", mechanic: "seats", word: "wave", friend: "kitten",
      intro: "Mermaid’s Mirror. Listen to the gentle waves.",
      story: { title: "Hello, Wave", text: "Panda waves at the sea. The wave waves back! “Hello, wave!” says Panda.", actors: ["panda", "wave"] },
    },
    {
      id: "starfall-path", world: 3, name: "Starfall Path", mechanic: "pairs", word: "star", friend: "fawn",
      intro: "Starfall Path. A little star is falling from the sky.",
      story: { title: "A Star for Poppy", text: "Poppy wishes on a falling star. The star lands in her hand. “I will keep you safe,” she says.", actors: ["poppy", "fawn", "star"] },
    },
    {
      id: "comet-carousel", world: 3, name: "Comet Carousel", mechanic: "missing", word: "moon", friend: "owl",
      intro: "Comet Carousel. The moon is sleepy in Moonbeam Meadow.",
      story: { title: "The Moon’s Blanket", text: "The moon is sleepy. Fawn brings a soft cloud blanket. “Good night, moon,” says Fawn.", actors: ["fawn", "moon"] },
    },
    {
      id: "crescent-cove", world: 3, name: "Crescent Cove", mechanic: "pack", word: "comet", friend: "fox",
      intro: "Crescent Cove. A comet is zooming past the train.",
      story: { title: "The Comet Train", text: "A comet zooms past the train. Owl draws it in the sky. Whoosh! What a fast comet!", actors: ["fox", "owl", "comet"] },
    },
    {
      id: "dreamflower-field", world: 3, name: "Dreamflower Field", mechanic: "trail", word: "dreamflower", friend: "bunny",
      intro: "Dreamflower Field. Dreamflowers are opening in the moonlight.",
      story: { title: "Dreamflowers", text: "The dreamflowers open when everyone whispers good night. Poppy whispers, “Sweet dreams.”", actors: ["bunny", "dreamflower"] },
    },
    {
      id: "crown-courtyard", world: 4, name: "Crown Courtyard", mechanic: "seats", word: "crown", friend: "panda",
      intro: "Crown Courtyard. Princess Poppy is wearing her golden crown.",
      story: { title: "The Crown Parade", text: "Poppy wears her golden crown. Every animal bows. “You are kind, Princess Poppy,” they say.", actors: ["poppy", "crown", "panda"] },
    },
    {
      id: "royal-carousel", world: 4, name: "Royal Carousel", mechanic: "pairs", word: "carousel", friend: "bunny",
      intro: "Royal Carousel. The castle carousel is spinning with music.",
      story: { title: "The Carousel", text: "The carousel spins with music. Bunny rides a unicorn. Fox rides a lion. Round and round!", actors: ["bunny", "fox", "carousel"] },
    },
    {
      id: "friendship-fountain", world: 4, name: "Friendship Fountain", mechanic: "missing", word: "fountain", friend: "duckling",
      intro: "Friendship Fountain. Everyone is making a wish.",
      story: { title: "The Wishing Fountain", text: "Everyone drops a wish into the fountain. Poppy wishes for happy friends. The water sparkles.", actors: ["duckling", "fountain"] },
    },
    {
      id: "rainbow-throne", world: 4, name: "Rainbow Throne", mechanic: "pack", word: "rainbow", friend: "kitten",
      intro: "Rainbow Throne. A rainbow is shining over the castle.",
      story: { title: "The Rainbow Promise", text: "All the friends stand under the rainbow. “We will remember this forever,” says Poppy.", actors: ["poppy", "kitten", "rainbow"] },
    },
  ].map((stop, index) => ({ ...stop, index, number: index + 1 }));
  const STOP_BY_ID = Object.fromEntries(STOPS.map((stop) => [stop.id, stop]));

  const MECHANICS = {
    trail: {
      label: "Memory Trail",
      study: "Watch the little lights glow.",
      answer: "Now tap the same path.",
      hint: "Start with the light that glowed first. It is on the left.",
      icon: "sparkle",
    },
    seats: {
      label: "Parade Seats",
      study: "Look who is sitting in each seat.",
      answer: "Tap the friends in the same seat order.",
      hint: "The first seat is on the left. Who sat there?",
      icon: "train",
    },
    pairs: {
      label: "Best Friends",
      study: "Look at the friends holding hands.",
      answer: "Tap two friends who were together.",
      hint: "Find two friends who were side by side in the photo.",
      icon: "pair",
    },
    missing: {
      label: "Who Is Missing?",
      study: "Look at the group photo. Remember everyone.",
      answer: "Who is missing? Tap that friend.",
      hint: "Look at the empty space in the photo. Who belongs there?",
      icon: "camera",
    },
    pack: {
      label: "Pack the Train",
      study: "Look at the tray. Remember who is packed.",
      answer: "Pack exactly those friends on the train.",
      hint: "Count the friends on the tray. Only those friends go on the train.",
      icon: "check",
    },
  };

  const ROUND_CONFIG = {
    trail: [{ length: 3, tokens: 5 }, { length: 4, tokens: 6 }, { length: 5, tokens: 7 }],
    seats: [{ count: 3 }, { count: 4 }, { count: 4 }],
    pairs: [{ pairs: 3 }, { pairs: 3 }, { pairs: 4 }],
    missing: [{ count: 4 }, { count: 5 }, { count: 6 }],
    pack: [{ count: 3 }, { count: 4 }, { count: 5 }],
  };

  const TRAIL_POSITIONS = [
    [16, 70], [31, 42], [51, 24], [71, 38], [83, 62], [60, 82], [36, 86],
  ];

  const NARRATION_TEXT = {
    welcome: "Welcome aboard the Memory Express. Every little memory lights up a magical world.",
    how: "Pick any stop. Look carefully, then tap what you remember. Pip can always help.",
    correct: "You remembered! Your mind photo is so clear.",
    reward: "A new lantern is glowing. Your memory made the world brighter.",
    finale: "You did it! All twenty lanterns are glowing. Welcome to the Rainbow Castle, Memory Keeper.",
  };

  /* ---------- Save data ---------- */
  function loadSave() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (data && data.version === 1 && typeof data.rounds === "object") {
        return { version: 1, rounds: {}, stories: [], world: 0, ...data };
      }
    } catch { /* Start a fresh journey. */ }
    return { version: 1, rounds: {}, stories: [], world: 0 };
  }
  let save = loadSave();

  function persist() {
    save.lanterns = completedStops().length;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* Play without storage. */ }
  }
  function roundCount(stop) { return Math.min(ROUNDS_PER_STOP, save.rounds[stop.id] || 0); }
  function completedStops() { return STOPS.filter((stop) => roundCount(stop) >= ROUNDS_PER_STOP); }
  function stopComplete(stop) { return roundCount(stop) >= ROUNDS_PER_STOP; }
  function storyUnlocked(stop) { return save.stories.includes(stop.id) || stopComplete(stop); }
  function progressTotals() {
    const rounds = STOPS.reduce((sum, stop) => sum + roundCount(stop), 0);
    return { stops: completedStops().length, rounds, totalRounds: STOPS.length * ROUNDS_PER_STOP };
  }

  /* ---------- Helpers ---------- */
  let seed = 20261203;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function sample(array, count) { return shuffle(array).slice(0, count); }
  function pick(array) { return array[Math.floor(random() * array.length)]; }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[character]);
  }
  function wordImage(key) {
    if (FRIEND_BY_ID[key]) return `assets/${FRIEND_BY_ID[key].img}`;
    if (key === "poppy") return `assets/friend-princess.png`;
    return `assets/words/${key}.png`;
  }
  function friendImage(id) { return `assets/${FRIEND_BY_ID[id].img}`; }
  function mainAsset(name) { return `assets/${name}`; }

  /* ---------- Audio ---------- */
  const soundButton = $("#sound-button");
  function updateSoundIcon() {
    soundButton.innerHTML = `<svg viewBox="0 0 48 48"><use href="#i-${PoppyAudio.isEnabled() ? "sound" : "mute"}"></use></svg>`;
    soundButton.setAttribute("aria-label", PoppyAudio.isEnabled() ? "Sound on" : "Sound off");
  }
  function narrate(keys) {
    const sequence = Array.isArray(keys) ? keys : [keys];
    const text = sequence.map((key) => NARRATION_TEXT[key] || "").filter(Boolean).join(" ");
    if (text) $("#announcer").textContent = text;
    return PoppyAudio.narrate(sequence);
  }

  /* ---------- World ---------- */
  const worldState = {
    lanterns: [],
    friends: [],
    blooms: [],
    artFront: $("#world-art-a"),
    artBack: $("#world-art-b"),
    artUrl: "",
  };

  function buildWorld() {
    const lanternLayer = $("#world-lanterns");
    for (let index = 0; index < 20; index += 1) {
      const lantern = document.createElement("div");
      lantern.className = "flying-lantern";
      lantern.style.left = `${5 + ((index * 37) % 89)}%`;
      lantern.style.top = `${40 + ((index * 53) % 46)}%`;
      lantern.style.animationDelay = `${(index % 7) * 0.6}s`;
      lantern.innerHTML = `<svg viewBox="0 0 48 64"><use href="#i-lantern"></use></svg>`;
      lanternLayer.appendChild(lantern);
      worldState.lanterns.push(lantern);
    }

    const fireflyLayer = $("#world-fireflies");
    for (let index = 0; index < 16; index += 1) {
      const firefly = document.createElement("i");
      firefly.className = "firefly";
      firefly.style.left = `${6 + ((index * 41) % 88)}%`;
      firefly.style.top = `${30 + ((index * 29) % 58)}%`;
      firefly.style.animationDelay = `${(index % 8) * 0.5}s, ${(index % 5) * 0.7}s`;
      fireflyLayer.appendChild(firefly);
    }

    const gardenLayer = $("#world-garden");
    const flower = `<svg viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="24" cy="24" r="6" fill="rgba(255,240,170,.85)" stroke="none"/><g fill="rgba(242,179,203,.9)" stroke="rgba(255,255,255,.7)"><ellipse cx="24" cy="11" rx="6" ry="8"/><ellipse cx="35" cy="18" rx="8" ry="6"/><ellipse cx="33" cy="31" rx="7" ry="6"/><ellipse cx="15" cy="31" rx="7" ry="6"/><ellipse cx="13" cy="18" rx="8" ry="6"/></g></g></svg>`;
    for (let index = 0; index < 16; index += 1) {
      const bloom = document.createElement("div");
      bloom.className = "garden-bloom";
      bloom.style.left = `${2 + ((index * 47) % 94)}%`;
      bloom.style.bottom = `${2 + ((index * 13) % 12)}%`;
      bloom.style.color = ["#f2b3cb", "#b79ad6", "#afe0cd", "#f7cbb0"][index % 4];
      bloom.innerHTML = flower;
      gardenLayer.appendChild(bloom);
      worldState.blooms.push(bloom);
    }

    const friendLayer = $("#world-friends");
    const friendPositions = [50, 8, 18, 28, 38, 62, 72, 82, 92];
    [POPPY, ...FRIENDS].forEach((friend, index) => {
      const node = document.createElement("div");
      node.className = "world-friend";
      node.dataset.friend = friend.id;
      node.style.left = `${friendPositions[index]}%`;
      node.innerHTML = `<img src="${mainAsset(friend.img)}" alt="">`;
      friendLayer.appendChild(node);
      worldState.friends.push(node);
    });
  }

  function setWorldArt(url) {
    if (worldState.artUrl === url) return;
    worldState.artUrl = url;
    const incoming = worldState.artBack;
    const outgoing = worldState.artFront;
    incoming.style.backgroundImage = `url("${url}")`;
    incoming.style.transition = "none";
    incoming.style.opacity = "0";
    requestAnimationFrame(() => {
      incoming.style.transition = "opacity 1.1s ease, transform 1.6s ease";
      incoming.style.opacity = "1";
      outgoing.style.opacity = "0";
      worldState.artFront = incoming;
      worldState.artBack = outgoing;
    });
  }

  function revealedFriendIds() {
    const ids = new Set();
    completedStops().forEach((stop) => ids.add(stop.friend));
    return ids;
  }

  function updateWorldProgress() {
    const totals = progressTotals();
    $("#lantern-count").textContent = String(totals.stops);
    worldState.lanterns.forEach((lantern, index) => lantern.classList.toggle("lit", index < totals.stops));
    const revealed = revealedFriendIds();
    worldState.friends.forEach((node) => {
      const id = node.dataset.friend;
      node.classList.toggle("shown", id === "poppy" || revealed.has(id));
    });
    worldState.blooms.forEach((bloom, index) => bloom.classList.toggle("bloomed", index < Math.min(16, totals.stops + 2)));
  }

  function lightLantern(index) {
    const lantern = worldState.lanterns[(index - 1 + 20) % 20];
    if (lantern) {
      lantern.classList.remove("lit");
      requestAnimationFrame(() => lantern.classList.add("lit"));
    }
  }

  /* ---------- Screens ---------- */
  const screens = {
    home: $("#home-screen"),
    journey: $("#journey-screen"),
    game: $("#game-screen"),
    album: $("#album-screen"),
  };
  let currentScreen = "home";

  function showScreen(name) {
    currentScreen = name;
    Object.entries(screens).forEach(([key, node]) => { node.hidden = key !== name; });
    document.body.dataset.screen = name;
    $("#home-button").hidden = name === "home";
    $("#album-top").hidden = name === "game" || name === "album";
    $("#pip").hidden = name === "home";
    hideWord();
    if (name === "home") {
      renderHome();
      setWorldArt("assets/bg-depot.png");
    } else if (name === "journey") {
      renderJourney();
      setWorldArt(`assets/${WORLDS[save.world || 0].bg}`);
    } else if (name === "album") {
      renderAlbum();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    if (name === "home") $("#pip").hidden = true;
  }

  /* ---------- Home ---------- */
  function renderHome() {
    const totals = progressTotals();
    $("#lantern-count").textContent = String(totals.stops);
    const startTitle = $("#start-title");
    const startSubtitle = $("#start-subtitle");
    if (totals.stops >= STOPS.length) {
      startTitle.textContent = "Ride again!";
      startSubtitle.textContent = "Your whole palace is waiting";
    } else if (totals.stops > 0) {
      startTitle.textContent = "Continue the journey";
      startSubtitle.textContent = `${totals.stops} of ${STOPS.length} lanterns are glowing`;
    } else {
      startTitle.textContent = "All aboard!";
      startSubtitle.textContent = "Begin your memory journey";
    }

    const holder = $("#home-friends");
    if (!holder.dataset.ready) {
      holder.innerHTML = [POPPY, ...FRIENDS].map((friend) => `
        <button class="home-friend" type="button" data-friend="${friend.id}" aria-label="Hear the word ${friend.name}">
          <img src="${mainAsset(friend.img)}" alt="">
          <span>${friend.name}</span>
        </button>`).join("");
      holder.dataset.ready = "1";
    }

    const albumCount = save.stories.length;
    $("#album-home").innerHTML = `${svgIcon("book", "0 0 64 54")}My Memory Book${albumCount ? ` · ${albumCount}` : ""}`;
  }

  /* ---------- Journey ---------- */
  function renderJourney() {
    const totals = progressTotals();
    $("#journey-count").textContent = String(totals.stops);
    const list = $("#station-list");
    list.innerHTML = WORLDS.map((world, worldIndex) => {
      const stops = STOPS.filter((stop) => stop.world === worldIndex);
      const done = stops.filter(stopComplete).length;
      return `
        <div class="world-group">
          <div class="world-group-head">
            <span class="world-group-bg" style="background-image:url('assets/${world.bg}')"></span>
            <div><span class="eyebrow">World ${worldIndex + 1}</span><h3>${world.name}</h3></div>
            <span class="world-group-count">${done} / ${stops.length}</span>
          </div>
          <div class="station-list">
            ${stops.map((stop) => {
              const rounds = roundCount(stop);
              const complete = rounds >= ROUNDS_PER_STOP;
              const next = !complete && rounds === totals.rounds % ROUNDS_PER_STOP && totals.stops > 0;
              return `
                <button class="station${complete ? " complete" : ""}${next ? " pulse" : ""}" type="button"
                  data-stop="${stop.id}" aria-label="${escapeHTML(stop.name)}, ${complete ? "complete" : `${rounds} of 3 memories`}">
                  <span class="station-badge">${complete ? svgIcon("star", "0 0 40 40") + "Done" : `${MECHANICS[stop.mechanic].label}`}</span>
                  <span class="station-art">
                    <img src="assets/${WORLDS[stop.world].bg}" alt="">
                    <span class="station-friend"><img src="${friendImage(stop.friend)}" alt=""></span>
                  </span>
                  <span class="station-copy">
                    <strong>${escapeHTML(stop.name)}</strong>
                    <small>Stop ${stop.number} · ${MECHANICS[stop.mechanic].label}</small>
                    <span class="station-progress">${[0, 1, 2].map((index) => `<i class="${index < rounds ? "done" : ""}"></i>`).join("")}</span>
                  </span>
                </button>`;
            }).join("")}
          </div>
        </div>`;
    }).join("");

    const revealed = revealedFriendIds();
    $("#friend-shelf").innerHTML = [POPPY, ...FRIENDS].map((friend) => {
      const unlocked = friend.id === "poppy" || revealed.has(friend.id);
      return `
        <button class="friend-chip${unlocked ? "" : " locked"}" type="button" data-friend="${friend.id}"
          aria-label="${unlocked ? `Hear the word ${friend.name}` : `${friend.name} is still sleeping`}">
          <img src="${mainAsset(friend.img)}" alt=""><span>${unlocked ? friend.name : "?"}</span>
        </button>`;
    }).join("");

    $("#book-button").innerHTML = `${svgIcon("book", "0 0 64 54")}My Memory Book`;
  }

  /* ---------- Word card ---------- */
  let wordTimer = 0;
  let lastWord = null;
  function showWord(key, source) {
    const data = WORD_DATA[key];
    if (!data) return;
    lastWord = { key, source };
    $("#word-image").src = source || wordImage(key);
    $("#word-image").alt = data.word;
    $("#word-name").textContent = data.word;
    $("#word-phrase").textContent = data.phrase;
    $("#word-card").hidden = false;
    PoppyAudio.sfx("flip");
    PoppyAudio.narrate(`word-${key}`);
    window.clearTimeout(wordTimer);
    wordTimer = window.setTimeout(hideWord, 6200);
  }
  function hideWord() {
    window.clearTimeout(wordTimer);
    $("#word-card").hidden = true;
  }

  /* ---------- Game ---------- */
  let currentStop = null;
  let roundIndex = 0;
  let round = null;
  let phase = "study";
  let replayingStop = false;

  function openStop(stopOrId, options = {}) {
    const stop = typeof stopOrId === "string" ? STOP_BY_ID[stopOrId] : stopOrId;
    if (!stop) return;
    currentStop = stop;
    replayingStop = stopComplete(stop);
    roundIndex = options.round ?? (replayingStop ? 0 : roundCount(stop));
    save.world = stop.world;
    persist();
    setWorldArt(`assets/${WORLDS[stop.world].bg}`);
    updateWorldProgress();
    showScreen("game");
    $("#pip").hidden = false;
    renderGameHeader();
    startRound();
  }

  function renderGameHeader() {
    $("#room-kicker").textContent = `${WORLDS[currentStop.world].name} · Stop ${currentStop.number}`;
    $("#room-name").textContent = currentStop.name;
    const pips = $("#round-pips");
    pips.innerHTML = [0, 1, 2].map((index) => {
      const done = index < roundIndex;
      const active = index === roundIndex;
      return `<i class="${done ? "done" : active ? "active" : ""}" aria-label="Memory ${index + 1}"></i>`;
    }).join("");
    $("#game-screen").dataset.round = String(roundIndex);
    $("#game-screen").dataset.stop = currentStop.id;
  }

  function startRound() {
    round = { mechanic: currentStop.mechanic, resolved: false, progress: 0, selected: [], answer: null };
    phase = "study";
    $("#game-screen").dataset.phase = "study";
    $("#game-screen").dataset.mechanic = round.mechanic;
    renderGameHeader();
    buildRound();
    renderStudy();
    renderControls();
    $("#prompt-text").textContent = MECHANICS[round.mechanic].study;
    $("#announcer").textContent = currentStop.intro;
    const keys = roundIndex === 0 ? [`stop-${currentStop.id}`, `m-${round.mechanic}`] : [`m-${round.mechanic}`];
    const narration = PoppyAudio.narrate(keys);
    if (round.mechanic === "trail") {
      phase = "watch";
      $("#game-screen").dataset.phase = "watch";
      renderControls();
      narration.then(() => { if (phase === "watch") playTrail(); });
    }
  }

  function buildRound() {
    const configs = ROUND_CONFIG[round.mechanic];
    const config = configs[roundIndex] || configs[configs.length - 1];
    round.config = config;
    if (round.mechanic === "trail") {
      round.tokens = sample(FRIEND_IDS, config.tokens);
      const count = config.length;
      const positions = Array.from({ length: round.tokens.length }, (_, index) => index);
      round.sequence = sample(positions, count).sort((a, b) => a - b);
      round.answer = round.sequence.map((index) => round.tokens[index]);
    } else if (round.mechanic === "seats") {
      round.order = sample(FRIEND_IDS, config.count);
      round.answer = [...round.order];
    } else if (round.mechanic === "pairs") {
      const picked = sample(FRIEND_IDS, config.pairs * 2);
      round.pairs = [];
      for (let index = 0; index < picked.length; index += 2) round.pairs.push([picked[index], picked[index + 1]]);
      round.pairOf = {};
      round.pairs.forEach((pair, pairIndex) => pair.forEach((friend) => { round.pairOf[friend] = pairIndex; }));
      round.remaining = round.pairs.map((_, index) => index);
      round.answer = round.pairs;
    } else if (round.mechanic === "missing") {
      round.group = sample(FRIEND_IDS, config.count);
      round.missingFriend = pick(round.group);
      round.answer = round.missingFriend;
    } else if (round.mechanic === "pack") {
      round.packed = sample(FRIEND_IDS, config.count);
      round.answer = [...round.packed];
    }
    $("#game-screen").dataset.answer = JSON.stringify(round.answer);
  }

  function stageShell(inner, extra = "") {
    return `<div class="stage-play ${extra}">
      <div class="stage-backdrop" style="background-image:url('assets/${WORLDS[currentStop.world].bg}')"></div>
      ${inner}
    </div>`;
  }

  function tokenHTML(friendId, index, { choice = false, label = false, extra = "" } = {}) {
    const friend = FRIEND_BY_ID[friendId];
    return `<button class="animal-token${choice ? " choice" : ""}${label ? " show-label" : ""} ${extra}" type="button"
      data-friend="${friendId}" data-index="${index}" aria-label="${friend.name}" ${choice ? "" : 'tabindex="-1"'}>
      <img src="${friendImage(friendId)}" alt=""><span class="token-label">${friend.name}</span>
    </button>`;
  }

  function renderStudy() {
    const stage = $("#game-stage");
    if (round.mechanic === "trail") {
      stage.innerHTML = stageShell(`
        <div class="trail-path">
          ${trailLine()}
          ${round.tokens.map((friend, index) => {
            const [x, y] = TRAIL_POSITIONS[index];
            return `<div class="trail-node" style="left:${x}%;top:${y}%">${tokenHTML(friend, index, { label: true })}</div>`;
          }).join("")}
        </div>
        <span class="stage-hint">Watch the glow travel along the path</span>
      `);
      return;
    }

    if (round.mechanic === "seats") {
      stage.innerHTML = stageShell(`
        <div class="seat-row">
          ${round.order.map((friend, index) => `
            <div class="seat filled" data-seat="${index}">
              <span class="seat-number">${index + 1}</span>
              ${tokenHTML(friend, index, { label: true })}
            </div>`).join("")}
        </div>
        <span class="stage-hint">Tap a friend to hear their English name</span>
      `);
      return;
    }

    if (round.mechanic === "pairs") {
      stage.innerHTML = stageShell(`
        <div class="pair-board">
          ${round.pairs.map((pair, pairIndex) => `
            <div class="pair-set" data-pair="${pairIndex}">
              ${pair.map((friend, index) => tokenHTML(friend, pairIndex * 2 + index, { label: true })).join("")}
              <span class="pair-heart">${svgIcon("pair", "0 0 64 48")}</span>
            </div>`).join("")}
        </div>
        <span class="stage-hint">These friends are best friends</span>
      `);
      return;
    }

    if (round.mechanic === "missing") {
      stage.innerHTML = stageShell(`
        <div class="photo-row">
          ${round.group.map((friend, index) => `
            <div class="photo-slot" data-slot="${index}">${tokenHTML(friend, index, { label: true })}</div>`).join("")}
        </div>
        <span class="stage-hint">Say hello to everyone in the photo</span>
      `);
      return;
    }

    stage.innerHTML = stageShell(`
      <div class="pack-shelf">
        ${round.packed.map((friend, index) => tokenHTML(friend, index, { label: true })).join("")}
      </div>
      <span class="stage-hint">These friends are packed for the train</span>
    `);
  }

  function trailLine() {
    const points = TRAIL_POSITIONS.slice(0, round.tokens.length).map(([x, y]) => `${x},${y}`).join(" ");
    return `<svg class="trail-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${points}" fill="none" stroke="rgba(231,196,119,.72)" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.4 2.6" vector-effect="non-scaling-stroke"></polyline>
    </svg>`;
  }

  function renderAnswer() {
    const stage = $("#game-stage");
    if (round.mechanic === "trail") {
      stage.innerHTML = stageShell(`
        <div class="trail-path">
          ${trailLine()}
          ${round.tokens.map((friend, index) => {
            const [x, y] = TRAIL_POSITIONS[index];
            return `<div class="trail-node" style="left:${x}%;top:${y}%">${tokenHTML(friend, index, { choice: true })}</div>`;
          }).join("")}
        </div>
        <span class="memory-count" id="memory-count">0 / ${round.sequence.length}</span>
        <span class="stage-hint">Tap the same path, starting from the first light</span>
      `);
    } else if (round.mechanic === "seats") {
      stage.innerHTML = stageShell(`
        <div class="seat-row">
          ${round.order.map((_, index) => `
            <div class="seat" data-seat="${index}">
              <span class="seat-number">${index + 1}</span>
            </div>`).join("")}
        </div>
        <div class="tray" id="answer-tray">
          ${shuffle(round.order).map((friend, index) => tokenHTML(friend, index, { choice: true })).join("")}
        </div>
        <span class="memory-count" id="memory-count">0 / ${round.order.length}</span>
      `);
      markNextSeat();
    } else if (round.mechanic === "pairs") {
      stage.innerHTML = stageShell(`
        <div class="option-grid" id="answer-tray">
          ${shuffle(FRIEND_IDS.filter((friend) => round.pairOf[friend] !== undefined))
            .map((friend, index) => tokenHTML(friend, index, { choice: true })).join("")}
        </div>
        <span class="memory-count" id="memory-count">0 / ${round.pairs.length} pairs</span>
        <span class="stage-hint">Tap two friends who were together</span>
      `);
    } else if (round.mechanic === "missing") {
      const options = shuffle([...round.group, ...FRIEND_IDS.filter((friend) => !round.group.includes(friend))]);
      stage.innerHTML = stageShell(`
        <div class="photo-row">
          ${round.group.map((friend, index) => `
            <div class="photo-slot${friend === round.missingFriend ? " empty target" : ""}" data-slot="${index}">
              ${friend === round.missingFriend ? "" : tokenHTML(friend, index)}
            </div>`).join("")}
        </div>
        <div class="option-grid" id="answer-tray">
          ${options.map((friend, index) => tokenHTML(friend, index, { choice: true })).join("")}
        </div>
      `);
    } else {
      stage.innerHTML = stageShell(`
        <span class="memory-count" id="memory-count">0 / ${round.packed.length}</span>
        <div class="option-grid" id="answer-tray">
          ${shuffle(FRIEND_IDS).map((friend, index) => tokenHTML(friend, index, { choice: true })).join("")}
        </div>
        <span class="stage-hint">Pack only the friends you saw on the tray</span>
      `);
    }
    renderControls();
  }

  function renderControls() {
    const controls = $("#game-controls");
    if (phase === "study") {
      if (round.mechanic === "trail") {
        controls.innerHTML = `<span class="stage-hint" style="position:static">Listen and watch…</span>`;
      } else {
        controls.innerHTML = `<button id="ready-button" class="big-action" type="button">${svgIcon("check", "0 0 48 48")}I remember!</button>`;
      }
    } else if (phase === "watch") {
      controls.innerHTML = `<span class="stage-hint" style="position:static">Listen and watch the path…</span>`;
    } else if (phase === "answer") {
      controls.innerHTML = round.mechanic === "trail"
        ? `<button id="watch-again" class="ghost-action" type="button">${svgIcon("sparkle", "0 0 50 50")}Watch again</button>`
        : `<button id="listen-button" class="ghost-action" type="button">${svgIcon("sound", "0 0 48 48")}Hear the clue</button>`;
    } else {
      controls.innerHTML = "";
    }
    $("#pip-hint").hidden = currentScreen !== "game";
  }

  function markNextSeat() {
    $$("#game-stage .seat").forEach((seat, index) => seat.classList.toggle("next-seat", index === round.progress));
  }

  function setProgress() {
    const counter = $("#memory-count");
    if (!counter) return;
    if (round.mechanic === "pairs") {
      counter.textContent = `${round.pairs.length - round.remaining.length} / ${round.pairs.length} pairs`;
    } else if (round.mechanic === "seats") {
      counter.textContent = `${round.progress} / ${round.order.length}`;
    } else if (round.mechanic === "pack") {
      counter.textContent = `${round.selected.length} / ${round.packed.length}`;
    } else if (round.mechanic === "trail") {
      counter.textContent = `${round.progress} / ${round.sequence.length}`;
    }
  }

  async function playTrail() {
    if (!round || round.mechanic !== "trail" || phase !== "watch") return;
    const tokens = $$("#game-stage .animal-token");
    tokens.forEach((token) => token.classList.remove("lit", "chosen"));
    await wait(420);
    for (let step = 0; step < round.sequence.length; step += 1) {
      if (phase !== "watch") return;
      const token = tokens.find((node) => Number(node.dataset.index) === round.sequence[step]);
      if (!token) return;
      token.classList.add("lit");
      PoppyAudio.sfx("lit", step);
      await wait(FAST ? 90 : 620);
      token.classList.remove("lit");
      await wait(FAST ? 30 : 170);
    }
    if (phase !== "watch") return;
    phase = "answer";
    round.progress = 0;
    $("#game-screen").dataset.phase = "answer";
    $("#prompt-text").textContent = MECHANICS.trail.answer;
    $("#announcer").textContent = MECHANICS.trail.answer;
    renderAnswer();
  }

  function onReady() {
    if (phase !== "study") return;
    phase = "answer";
    round.progress = 0;
    round.selected = [];
    $("#game-screen").dataset.phase = "answer";
    $("#prompt-text").textContent = MECHANICS[round.mechanic].answer;
    $("#announcer").textContent = MECHANICS[round.mechanic].answer;
    PoppyAudio.sfx("snap");
    hideWord();
    renderAnswer();
  }

  function onStageClick(event) {
    const token = event.target.closest(".animal-token");
    if (!token) return;
    const friendId = token.dataset.friend;
    if (phase === "study") {
      showWord(friendId, friendImage(friendId));
      return;
    }
    if (phase !== "answer" || !token.classList.contains("choice")) return;
    if (currentStop.mechanic === "trail") handleTrailTap(token);
    else if (currentStop.mechanic === "seats") handleSeatTap(token, friendId);
    else if (currentStop.mechanic === "pairs") handlePairTap(token, friendId);
    else if (currentStop.mechanic === "missing") handleMissingTap(token, friendId);
    else handlePackTap(token, friendId);
  }

  function wrongToken(token, message = "Almost! Look once more.") {
    PoppyAudio.sfx("wrong");
    token.classList.add("wrong");
    window.setTimeout(() => token.classList.remove("wrong"), 420);
    pipSay(message);
  }

  function handleTrailTap(token) {
    const index = Number(token.dataset.index);
    if (index === round.sequence[round.progress]) {
      token.classList.add("chosen");
      token.classList.remove("choice");
      round.progress += 1;
      PoppyAudio.sfx("correct", round.progress);
      setProgress();
      if (round.progress >= round.sequence.length) winRound();
    } else {
      wrongToken(token, "Nearly! Watch the path once more.");
      round.progress = 0;
      $$("#game-stage .animal-token").forEach((node) => node.classList.remove("chosen"));
      setProgress();
      phase = "watch";
      $("#game-screen").dataset.phase = "watch";
      $("#prompt-text").textContent = "Watch the path again.";
      renderControls();
      window.setTimeout(playTrail, FAST ? 80 : 700);
    }
  }

  function handleSeatTap(token, friendId) {
    if (friendId === round.order[round.progress]) {
      const seat = $(`#game-stage .seat[data-seat="${round.progress}"]`);
      if (seat) {
        seat.classList.add("filled");
        seat.insertAdjacentHTML("beforeend", tokenHTML(friendId, round.progress));
        seat.classList.remove("next-seat");
      }
      token.classList.add("gone");
      token.classList.remove("choice");
      round.progress += 1;
      PoppyAudio.sfx("correct", round.progress);
      setProgress();
      markNextSeat();
      if (round.progress >= round.order.length) winRound();
    } else {
      wrongToken(token, "That seat is for someone else. Who sat first?");
    }
  }

  function handlePairTap(token, friendId) {
    if (round.selected.includes(friendId)) {
      round.selected = round.selected.filter((id) => id !== friendId);
      token.classList.remove("chosen");
      return;
    }
    round.selected.push(friendId);
    token.classList.add("chosen");
    PoppyAudio.sfx("tick");
    if (round.selected.length < 2) return;
    const [first, second] = round.selected;
    if (round.pairOf[first] === round.pairOf[second]) {
      const pairIndex = round.pairOf[first];
      round.remaining = round.remaining.filter((index) => index !== pairIndex);
      PoppyAudio.sfx("correct", round.pairs.length - round.remaining.length);
      $$("#game-stage .animal-token.choice").forEach((node) => {
        if (node.dataset.friend === first || node.dataset.friend === second) {
          node.classList.add("correct");
          node.classList.remove("choice");
          window.setTimeout(() => node.classList.add("gone"), 320);
        }
      });
      round.selected = [];
      setProgress();
      if (round.remaining.length === 0) winRound();
    } else {
      wrongToken(token, "They were not together. Try another pair.");
      const chosen = $$("#game-stage .animal-token.chosen");
      window.setTimeout(() => {
        chosen.forEach((node) => node.classList.remove("chosen"));
        round.selected = [];
      }, 460);
    }
  }

  function handleMissingTap(token, friendId) {
    if (friendId === round.missingFriend) {
      const slot = $("#game-stage .photo-slot.empty");
      if (slot) {
        slot.classList.remove("empty", "target");
        slot.innerHTML = tokenHTML(friendId, 0);
      }
      token.classList.add("gone");
      token.classList.remove("choice");
      PoppyAudio.sfx("correct");
      winRound();
    } else {
      wrongToken(token, "That friend is already in the photo. Who is missing?");
    }
  }

  function handlePackTap(token, friendId) {
    if (round.packed.includes(friendId)) {
      if (round.selected.includes(friendId)) return;
      round.selected.push(friendId);
      token.classList.add("chosen");
      token.classList.remove("choice");
      PoppyAudio.sfx("correct", round.selected.length);
      setProgress();
      if (round.selected.length === round.packed.length) winRound();
    } else {
      wrongToken(token, "That friend was not on the tray. Pack only the ones you saw.");
    }
  }

  async function winRound() {
    if (!round || round.resolved) return;
    round.resolved = true;
    phase = "celebrate";
    $("#game-screen").dataset.phase = "celebrate";
    $("#game-controls").innerHTML = "";
    PoppyAudio.sfx("correct");
    confetti(24);
    await wait(FAST ? 120 : 850);
    const wasComplete = stopComplete(currentStop);
    if (!wasComplete) {
      save.rounds[currentStop.id] = Math.min(ROUNDS_PER_STOP, (save.rounds[currentStop.id] || 0) + 1);
    }
    persist();
    updateWorldProgress();
    if (replayingStop || stopComplete(currentStop)) {
      completeStop(false);
    } else {
      showReward("round");
    }
  }

  function completeStop(isReplay) {
    if (!save.stories.includes(currentStop.id)) save.stories.push(currentStop.id);
    save.world = currentStop.world;
    persist();
    updateWorldProgress();
    lightLantern(progressTotals().stops);
    PoppyAudio.sfx("reward");
    confetti(50);
    showReward("stop");
  }

  /* ---------- Reward ---------- */
  let rewardAction = null;
  function showReward(mode) {
    const totals = progressTotals();
    const allDone = totals.stops >= STOPS.length;
    const reward = $("#reward");
    reward.hidden = false;
    $("#reward-kicker").textContent = mode === "round" ? `Memory ${roundIndex + 1} of ${ROUNDS_PER_STOP}` : "A new lantern is glowing";
    $("#reward-art").innerHTML = `<img src="${mode === "round" ? friendImage(currentStop.friend) : wordImage(currentStop.word)}" alt="">`;
    $("#reward-story").innerHTML = "";

    if (mode === "round") {
      $("#reward-title").textContent = pick(["Beautiful remembering!", "Your mind photo is perfect!", "You caught the magic!", "Sparkling memory!"]);
      $("#reward-text").textContent = `You remembered every detail at ${currentStop.name}. ${FRIEND_BY_ID[currentStop.friend].name} is so proud of you.`;
      rewardAction = { type: "round" };
      $("#reward-next").innerHTML = `<span class="button-seal">${svgIcon("train", "0 0 80 58")}</span><span><strong>Next memory</strong><small>One more little adventure</small></span><span class="button-arrow">›</span>`;
    } else {
      const firstTime = !replayingStop;
      $("#reward-title").textContent = firstTime ? "Stop complete!" : "You remembered it again!";
      $("#reward-text").textContent = firstTime
        ? `All three memories at ${currentStop.name} are yours. ${FRIEND_BY_ID[currentStop.friend].name} joins the Memory Express!`
        : `Your mind photo is still sparkling at ${currentStop.name}. What a wonderful memory!`;
      $("#reward-story").innerHTML = `
        <strong>${escapeHTML(currentStop.story.title)}</strong>
        <span>${escapeHTML(currentStop.story.text)}</span>
        <button class="story-word" type="button" data-story="${currentStop.id}" style="margin-top:8px">${svgIcon("sound", "0 0 48 48")}Hear this story</button>`;
      rewardAction = { type: "stop", allDone };
      const label = allDone ? "Open the Rainbow Castle" : "Ride to the next stop";
      const sub = allDone ? "Every lantern is glowing" : "There is more magic ahead";
      $("#reward-next").innerHTML = `<span class="button-seal">${svgIcon(allDone ? "sparkle" : "train", allDone ? "0 0 50 50" : "0 0 80 58")}</span><span><strong>${label}</strong><small>${sub}</small></span><span class="button-arrow">›</span>`;
    }
    $("#reward-map").textContent = "Look at the Dream Line";
  }

  function closeReward() { $("#reward").hidden = true; }

  function rewardNext() {
    closeReward();
    if (!rewardAction) return;
    if (rewardAction.type === "round") {
      roundIndex += 1;
      startRound();
      return;
    }
    if (rewardAction.allDone) {
      showFinale();
      return;
    }
    const next = nextIncomplete(currentStop.id);
    if (next) travelTo(next);
    else showFinale();
  }

  function nextIncomplete(afterId) {
    const start = STOPS.findIndex((stop) => stop.id === afterId);
    for (let offset = 1; offset <= STOPS.length; offset += 1) {
      const stop = STOPS[(start + offset) % STOPS.length];
      if (!stopComplete(stop)) return stop;
    }
    return null;
  }

  function travelTo(stop) {
    const travel = $("#travel");
    travel.hidden = false;
    travel.classList.add("show");
    PoppyAudio.sfx("whoosh");
    $("#pip").hidden = true;
    window.setTimeout(() => {
      openStop(stop);
      window.setTimeout(() => {
        travel.classList.remove("show");
        window.setTimeout(() => { travel.hidden = true; }, 500);
      }, FAST ? 80 : 750);
    }, FAST ? 60 : 1350);
  }

  /* ---------- Album ---------- */
  let albumReturn = "journey";
  function openAlbum(returnTo = "journey") {
    albumReturn = returnTo;
    setWorldArt(`assets/${WORLDS[save.world || 0].bg}`);
    showScreen("album");
    $("#pip").hidden = false;
    PoppyAudio.sfx("flip");
  }

  function renderAlbum() {
    const unlocked = STOPS.filter(storyUnlocked).length;
    $("#album-subtitle").textContent = `${unlocked} of ${STOPS.length} stories are waiting. Tap a glowing page to hear its English story.`;
    $("#album-grid").innerHTML = STOPS.map((stop) => {
      const isOpen = storyUnlocked(stop);
      return `
        <button class="album-page${isOpen ? "" : " locked"}" type="button" data-story="${stop.id}"
          aria-label="${isOpen ? `Open the story ${escapeHTML(stop.story.title)}` : `${escapeHTML(stop.name)} story is locked`}">
          <span class="album-page-art"><img src="assets/${WORLDS[stop.world].bg}" alt=""><span class="album-word"><img src="assets/words/${stop.word}.png" alt=""></span></span>
          ${isOpen ? `<span class="album-spark">${svgIcon("sparkle", "0 0 50 50")}</span>` : `<span class="album-lock">${svgIcon("lock", "0 0 48 48")}</span>`}
          <span class="album-page-copy">
            <strong>${isOpen ? escapeHTML(stop.story.title) : "A secret story"}</strong>
            <small>${escapeHTML(stop.name)} · ${escapeHTML(WORD_DATA[stop.word].word)}</small>
          </span>
        </button>`;
    }).join("");
  }

  /* ---------- Story viewer ---------- */
  function openStory(stopId) {
    const stop = STOP_BY_ID[stopId];
    if (!stop) return;
    if (!storyUnlocked(stop)) {
      pipSay(`Finish the memories at ${stop.name} to open this story.`);
      return;
    }
    $("#story-station").textContent = `${WORLDS[stop.world].name} · Stop ${stop.number}`;
    $("#story-title").textContent = stop.story.title;
    $("#story-text").textContent = stop.story.text;
    $("#story-art").innerHTML = stop.story.actors.map((actor) => {
      if (FRIEND_BY_ID[actor]) return `<img src="${friendImage(actor)}" alt="${FRIEND_BY_ID[actor].name}">`;
      if (actor === "poppy") return `<img src="${mainAsset(POPPY.img)}" alt="Princess Poppy">`;
      return `<img class="object" src="${wordImage(actor)}" alt="${WORD_DATA[actor]?.word || actor}">`;
    }).join("");
    const wordKeys = [...new Set([stop.word, stop.friend])];
    $("#story-words").innerHTML = wordKeys.map((key) => `
      <button class="story-word" type="button" data-word="${key}">${svgIcon("sound", "0 0 48 48")}${escapeHTML(WORD_DATA[key].word)}</button>`).join("");
    $("#story-viewer").hidden = false;
    PoppyAudio.sfx("flip");
    window.setTimeout(() => PoppyAudio.narrate(`story-${stop.id}`), 420);
  }
  function closeStory() {
    $("#story-viewer").hidden = true;
    PoppyAudio.stopNarration();
  }

  /* ---------- Finale ---------- */
  function showFinale() {
    $("#finale-friends").innerHTML = FRIENDS.map((friend, index) => `
      <img src="${friendImage(friend.id)}" alt="${friend.name}" style="animation-delay:${index * 0.08}s">`).join("");
    $("#finale").hidden = false;
    PoppyAudio.sfx("finale");
    confetti(80);
    PoppyAudio.narrate("finale");
    $("#announcer").textContent = NARRATION_TEXT.finale;
  }
  function closeFinale() {
    $("#finale").hidden = true;
    PoppyAudio.stopNarration();
  }

  /* ---------- Pip ---------- */
  let pipTimer = 0;
  function pipSay(text, narrationKey) {
    const speech = $("#pip-speech");
    speech.textContent = text;
    speech.hidden = false;
    if (narrationKey) PoppyAudio.narrate(narrationKey);
    window.clearTimeout(pipTimer);
    pipTimer = window.setTimeout(() => { speech.hidden = true; }, 7000);
  }
  function askPip() {
    if (currentScreen === "game" && round) {
      pipSay(MECHANICS[round.mechanic].hint, `hint-${round.mechanic}`);
    } else if (currentScreen === "journey") {
      pipSay("Pick any stop you like. Nothing is timed, and you can always try again.", "how");
    } else if (currentScreen === "album") {
      pipSay("Tap a glowing page to hear a story. Locked pages open when you finish their stop.");
    } else {
      pipSay("Tap a friend to hear an English word.", "welcome");
    }
  }

  /* ---------- Effects ---------- */
  function confetti(count = 30) {
    const holder = $("#confetti");
    const colors = ["#f2b3cb", "#b79ad6", "#e7c477", "#afe0cd", "#f7cbb0", "#e68fb5", "#9d83cd"];
    for (let index = 0; index < count; index += 1) {
      const piece = document.createElement("i");
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[index % colors.length];
      piece.style.setProperty("--dur", `${2 + Math.random() * 2.2}s`);
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.width = `${5 + Math.random() * 7}px`;
      piece.style.height = `${8 + Math.random() * 9}px`;
      holder.appendChild(piece);
      window.setTimeout(() => piece.remove(), 5200);
    }
  }

  function burstAt(element, glyphs = ["✨", "⭐", "💖"]) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    glyphs.forEach((glyph, index) => {
      const node = document.createElement("span");
      node.className = "fx";
      node.textContent = glyph;
      node.style.left = `${rect.left + rect.width / 2}px`;
      node.style.top = `${rect.top + rect.height / 2}px`;
      node.style.animationDelay = `${index * 0.08}s`;
      $("#effects").appendChild(node);
      window.setTimeout(() => node.remove(), 1400);
    });
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    $("#start-button").addEventListener("click", () => {
      PoppyAudio.ensureContext();
      PoppyAudio.sfx("whoosh");
      showScreen("journey");
    });
    $("#home-button").addEventListener("click", () => {
      PoppyAudio.sfx("tap");
      if (currentScreen === "game" || currentScreen === "album") showScreen("journey");
      else showScreen("home");
    });
    $("#album-top").addEventListener("click", () => openAlbum(currentScreen === "home" ? "home" : "journey"));
    $("#album-home").addEventListener("click", () => openAlbum("home"));
    $("#book-button").addEventListener("click", () => openAlbum("journey"));
    $("#album-back").addEventListener("click", () => showScreen(albumReturn));
    $("#album-journey").addEventListener("click", () => showScreen("journey"));
    $("#journey-home").addEventListener("click", () => showScreen("home"));
    $("#how-button").addEventListener("click", () => { $("#how-view").hidden = false; PoppyAudio.narrate("how"); });
    $("#how-close").addEventListener("click", () => { $("#how-view").hidden = true; PoppyAudio.stopNarration(); });
    $("#how-view").addEventListener("click", (event) => { if (event.target === $("#how-view")) { $("#how-view").hidden = true; PoppyAudio.stopNarration(); } });

    $("#sound-button").addEventListener("click", () => {
      PoppyAudio.toggle();
      updateSoundIcon();
      PoppyAudio.sfx("tap");
    });

    $("#game-back").addEventListener("click", () => {
      PoppyAudio.stopNarration();
      PoppyAudio.sfx("tap");
      showScreen("journey");
    });

    $("#prompt-sound").addEventListener("click", () => {
      if (!round) return;
      PoppyAudio.narrate(`m-${round.mechanic}`);
      if (phase === "study" || phase === "watch") $("#announcer").textContent = MECHANICS[round.mechanic].study;
      else $("#announcer").textContent = MECHANICS[round.mechanic].answer;
    });

    $("#game-stage").addEventListener("click", onStageClick);

    $("#game-controls").addEventListener("click", (event) => {
      if (event.target.closest("#ready-button")) onReady();
      else if (event.target.closest("#watch-again")) {
        if (phase !== "answer" || !round) return;
        phase = "watch";
        round.progress = 0;
        $("#game-screen").dataset.phase = "watch";
        $("#prompt-text").textContent = "Watch the path again.";
        renderAnswer();
        renderControls();
        playTrail();
      } else if (event.target.closest("#listen-button")) {
        if (round) {
          PoppyAudio.narrate(`m-${round.mechanic}`);
          $("#prompt-text").textContent = MECHANICS[round.mechanic].answer;
        }
      }
    });

    $("#pip-hint").addEventListener("click", askPip);
    $("#pip").addEventListener("click", askPip);
    $("#pip-speech").addEventListener("click", () => { $("#pip-speech").hidden = true; });

    $("#station-list").addEventListener("click", (event) => {
      const station = event.target.closest(".station");
      if (!station) return;
      PoppyAudio.ensureContext();
      PoppyAudio.sfx("whoosh");
      openStop(station.dataset.stop);
    });
    $("#friend-shelf").addEventListener("click", (event) => {
      const chip = event.target.closest(".friend-chip");
      if (!chip) return;
      if (chip.classList.contains("locked")) {
        pipSay(`${FRIEND_BY_ID[chip.dataset.friend].name} is still sleeping. Finish a stop to wake them!`);
        return;
      }
      showWord(chip.dataset.friend, friendImage(chip.dataset.friend));
    });
    $("#home-friends").addEventListener("click", (event) => {
      const chip = event.target.closest(".home-friend");
      if (!chip) return;
      showWord(chip.dataset.friend, friendImage(chip.dataset.friend));
    });

    $("#word-replay").addEventListener("click", (event) => {
      event.stopPropagation();
      if (!lastWord) return;
      PoppyAudio.narrate(`word-${lastWord.key}`);
      $("#word-card").hidden = false;
    });

    $("#reward-next").addEventListener("click", rewardNext);
    $("#reward-map").addEventListener("click", () => {
      closeReward();
      showScreen("journey");
    });
    $("#reward-story").addEventListener("click", (event) => {
      const button = event.target.closest("[data-story]");
      if (button) openStory(button.dataset.story);
    });

    $("#album-grid").addEventListener("click", (event) => {
      const page = event.target.closest(".album-page");
      if (!page) return;
      if (page.classList.contains("locked")) {
        const stop = STOP_BY_ID[page.dataset.story];
        pipSay(`Finish the memories at ${stop.name} to open this story.`);
        return;
      }
      openStory(page.dataset.story);
    });

    $("#story-close").addEventListener("click", closeStory);
    $("#story-viewer").addEventListener("click", (event) => { if (event.target === $("#story-viewer")) closeStory(); });
    $("#story-listen").addEventListener("click", () => {
      const station = STOPS.find((stop) => stop.story.title === $("#story-title").textContent);
      if (station) PoppyAudio.narrate(`story-${station.id}`);
    });
    $("#story-words").addEventListener("click", (event) => {
      const button = event.target.closest("[data-word]");
      if (!button) return;
      PoppyAudio.narrate(`word-${button.dataset.word}`);
      PoppyAudio.sfx("flip");
    });

    $("#finale-book").addEventListener("click", () => { closeFinale(); openAlbum("journey"); });
    $("#finale-play").addEventListener("click", () => { closeFinale(); showScreen("journey"); });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!$("#story-viewer").hidden) closeStory();
      else if (!$("#how-view").hidden) { $("#how-view").hidden = true; PoppyAudio.stopNarration(); }
      else if (!$("#finale").hidden) closeFinale();
      else if (!$("#reward").hidden) { /* Keep the reward until the child chooses. */ }
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    buildWorld();
    updateSoundIcon();
    updateWorldProgress();
    setWorldArt("assets/bg-depot.png");
    bindEvents();
    showScreen("home");
    $("#pip").hidden = true;
    persist();

    window.MemoryExpressDebug = {
      get save() { return JSON.parse(JSON.stringify(save)); },
      get stop() { return currentStop ? { ...currentStop } : null; },
      get round() { return round ? JSON.parse(JSON.stringify({ ...round, pairOf: round.pairOf })) : null; },
      get screen() { return currentScreen; },
      get phase() { return phase; },
      openStop(id, index) { openStop(STOP_BY_ID[id], { round: index }); },
      showScreen(name) { showScreen(name); },
      openAlbum(returnTo) { openAlbum(returnTo); },
      showFinale() { showFinale(); },
      reset() { save = { version: 1, rounds: {}, stories: [], world: 0 }; persist(); updateWorldProgress(); showScreen("home"); },
    };
  }

  boot();
})();
