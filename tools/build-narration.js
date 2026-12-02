const fs = require("fs");
const path = require("path");

const stops = [
  ["glowberry-gate", "Glowberry Gate. Little fireflies are waking up in Firefly Hollow.", "The Firefly Lantern", "Owl finds a tiny firefly at the gate. “Hello, little firefly!” The firefly lights the way home."],
  ["lantern-lane", "Lantern Lane. Golden lanterns glow along the train line.", "A Lantern for Pip", "Pip hangs a golden lantern on the train. Bunny and Fox can see the path. What a cosy ride!"],
  ["mushroom-circle", "Mushroom Circle. The animals are having a picnic.", "The Mushroom Picnic", "Panda and Fawn share a picnic by a big mushroom. “Yum!” says Panda. “Thank you!” says Fawn."],
  ["whispering-woods", "Whispering Woods. Someone is hiding among the trees.", "Where Is Owl?", "The animals play hide-and-seek in the woods. Owl hides in a tall tree. Can you find Owl?"],
  ["rosebud-platform", "Rosebud Platform. A sweet rose is blooming at Petal Station.", "Poppy’s Rose", "Poppy picks one pink rose at the station. She gives it to Puppy. “For me?” says Puppy. “Yes!” says Poppy."],
  ["tulip-terrace", "Tulip Terrace. Tulips are dancing in the morning breeze.", "The Tulip Dance", "Duckling dances between the tulips. One, two, three little steps! The flowers dance too."],
  ["daisy-dell", "Daisy Dell. Daisy crowns for everyone!", "Daisy Crowns", "Kitten and Bunny make daisy crowns. Kitten wears one. Bunny wears two!"],
  ["butterfly-bend", "Butterfly Bend. A butterfly is looking for a friend.", "Butterfly Friends", "A butterfly lands on Fox’s nose. Fox giggles. “You are my butterfly friend!”"],
  ["pearl-pier", "Pearl Pier. Something shiny is waiting by the sea.", "The Shell Surprise", "Duckling finds a pink shell by the sea. Inside is a tiny pearl. “A treasure!” she says."],
  ["coral-carousel", "Coral Carousel. A pearl parade is about to begin.", "The Pearl Parade", "Pip puts the pearl on a little cushion. All the animals come to see it. What a shiny parade!"],
  ["seafoam-steps", "Seafoam Steps. Starfish is hopping on the stepping stones.", "Starfish Steps", "Starfish shows Puppy the stepping stones. Hop, hop, hop! Puppy counts every one."],
  ["mermaids-mirror", "Mermaid’s Mirror. Listen to the gentle waves.", "Hello, Wave", "Panda waves at the sea. The wave waves back! “Hello, wave!” says Panda."],
  ["starfall-path", "Starfall Path. A little star is falling from the sky.", "A Star for Poppy", "Poppy wishes on a falling star. The star lands in her hand. “I will keep you safe,” she says."],
  ["comet-carousel", "Comet Carousel. The moon is sleepy in Moonbeam Meadow.", "The Moon’s Blanket", "The moon is sleepy. Fawn brings a soft cloud blanket. “Good night, moon,” says Fawn."],
  ["crescent-cove", "Crescent Cove. A comet is zooming past the train.", "The Comet Train", "A comet zooms past the train. Owl draws it in the sky. Whoosh! What a fast comet!"],
  ["dreamflower-field", "Dreamflower Field. Dreamflowers are opening in the moonlight.", "Dreamflowers", "The dreamflowers open when everyone whispers good night. Poppy whispers, “Sweet dreams.”"],
  ["crown-courtyard", "Crown Courtyard. Princess Poppy is wearing her golden crown.", "The Crown Parade", "Poppy wears her golden crown. Every animal bows. “You are kind, Princess Poppy,” they say."],
  ["royal-carousel", "Royal Carousel. The castle carousel is spinning with music.", "The Carousel", "The carousel spins with music. Bunny rides a unicorn. Fox rides a lion. Round and round!"],
  ["friendship-fountain", "Friendship Fountain. Everyone is making a wish.", "The Wishing Fountain", "Everyone drops a wish into the fountain. Poppy wishes for happy friends. The water sparkles."],
  ["rainbow-throne", "Rainbow Throne. A rainbow is shining over the castle.", "The Rainbow Promise", "All the friends stand under the rainbow. “We will remember this forever,” says Poppy."],
];

const words = {
  firefly: ["firefly", "a tiny glowing firefly"],
  lantern: ["lantern", "a warm golden lantern"],
  mushroom: ["mushroom", "a round little mushroom"],
  owl: ["owl", "a wise little owl"],
  rose: ["rose", "a soft pink rose"],
  tulip: ["tulip", "a pretty pink tulip"],
  daisy: ["daisy", "a cheerful white daisy"],
  butterfly: ["butterfly", "a delicate butterfly"],
  shell: ["shell", "a pearly seashell"],
  pearl: ["pearl", "a shiny little pearl"],
  starfish: ["starfish", "a smiley starfish"],
  wave: ["wave", "a gentle little wave"],
  star: ["star", "a glowing little star"],
  moon: ["moon", "a sleepy crescent moon"],
  comet: ["comet", "a fast sparkling comet"],
  dreamflower: ["dreamflower", "a magical dreamflower"],
  crown: ["crown", "a golden princess crown"],
  carousel: ["carousel", "a spinning carousel"],
  fountain: ["fountain", "a sparkling fountain"],
  rainbow: ["rainbow", "a soft pastel rainbow"],
  bunny: ["bunny", "a soft little bunny"],
  fox: ["fox", "a clever little fox"],
  panda: ["panda", "a cuddly baby panda"],
  fawn: ["fawn", "a gentle baby deer"],
  duckling: ["duckling", "a fluffy yellow duckling"],
  kitten: ["kitten", "a pretty little kitten"],
  puppy: ["puppy", "a happy little puppy"],
  poppy: ["Poppy", "Princess Poppy"],
};

const lines = [
  { key: "welcome", text: "Welcome aboard the Memory Express. Every little memory lights up a magical world." },
  { key: "how", text: "Pick any stop. Look carefully, then tap what you remember. Pip can always help." },
  { key: "m-trail", text: "Watch the little lights. Then tap the same path." },
  { key: "m-seats", text: "Look who is sitting in each seat. Then tap the friends in the same order." },
  { key: "m-pairs", text: "Look at the friends holding hands. Then tap each pair." },
  { key: "m-missing", text: "Look at the group photo. Then find who is missing." },
  { key: "m-pack", text: "Look at the tray. Then pack exactly those friends on the train." },
  { key: "hint-trail", text: "Start with the light that glowed first. It is on the left." },
  { key: "hint-seats", text: "The first seat is on the left. Who sat there?" },
  { key: "hint-pairs", text: "Find two friends who were side by side in the photo." },
  { key: "hint-missing", text: "Look at the empty space in the photo. Who belongs there?" },
  { key: "hint-pack", text: "Count the friends on the tray. Only those friends go on the train." },
  { key: "correct-0", text: "You remembered! Your mind photo is so clear." },
  { key: "correct-1", text: "Beautiful remembering!" },
  { key: "correct-2", text: "You caught the magic!" },
  { key: "correct-3", text: "Your memory made the world sparkle!" },
  { key: "try-0", text: "Good try. Let your eyes take another look." },
  { key: "try-1", text: "Almost! Look once more." },
  { key: "reward", text: "A new lantern is glowing. Your memory made the world brighter." },
  { key: "finale", text: "You did it! All twenty lanterns are glowing. Welcome to the Rainbow Castle, Memory Keeper." },
];

for (const [id, intro, title, text] of stops) {
  lines.push({ key: `stop-${id}`, text: intro });
  lines.push({ key: `story-${id}`, text: `${title}. ${text}` });
}
for (const [key, [word, phrase]] of Object.entries(words)) {
  lines.push({ key: `word-${key}`, text: `${word}. ${phrase}.` });
}

const output = path.join(__dirname, "narration-lines.json");
fs.writeFileSync(output, JSON.stringify(lines, null, 2) + "\n", "utf8");
console.log(`Wrote ${lines.length} narration lines to ${output}`);
