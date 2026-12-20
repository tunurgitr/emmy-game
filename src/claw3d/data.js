// ==========================================================================
//  Clawmania — the catalog: 7 rarities, 8 claw machines, 42 capsule prizes
//  (6 themes × one of every rarity) and the 25 prizes at the Ticket Counter.
//  Every prize has a 3D model spec (`m`, built in models.js) and a `play` type
//  (pet · spin · bounce · glow · music · shake · hop · squish — see play.js).
//  Gentle rule: anything with a face is only ever petted, hopped, sung or spun
//  — squish is for faceless squishies only.
// ==========================================================================
export const RARITIES = {
  common:    { name: "Common",    color: "#8f9db3", tickets: 6,   rank: 0 },
  uncommon:  { name: "Uncommon",  color: "#3fbf62", tickets: 10,  rank: 1 },
  rare:      { name: "Rare",      color: "#3d8bff", tickets: 18,  rank: 2 },
  epic:      { name: "Epic",      color: "#a35cff", tickets: 30,  rank: 3 },
  legendary: { name: "Legendary", color: "#ffae00", tickets: 50,  rank: 4, cls: "goldshine" },
  mythic:    { name: "Mythic",    color: "#ff4f9a", tickets: 80,  rank: 5, cls: "pinkshine" },
  cosmic:    { name: "Cosmic",    color: "#7a5cff", tickets: 150, rank: 6, cls: "rainbow" },
};
export const RARITY_IDS = Object.keys(RARITIES);

// grip: how well the claw holds (0..1) · luck: misses until SUPER GRIP · odds: rarity weights
export const MACHINES = [
  { id: "sunny",  name: "Sunny Scoop",    emoji: "🌞", cost: 2,  theme: "toy",    grip: 0.95, luck: 4, body: "#ffb52e", trim: "#ff6a3d", led: "#ffe066", caps: ["#ff6a6a", "#ffd23f", "#6ad0ff", "#7be08a", "#ff9ad5"], odds: { common: 56, uncommon: 28, rare: 11, epic: 4, legendary: 1 }, blurb: "The easiest claw in the arcade — perfect for warming up!" },
  { id: "cluck",  name: "Cluck Claw",     emoji: "🐔", cost: 3,  theme: "chick",  grip: 0.9,  luck: 5, body: "#ff5a4a", trim: "#ffd23f", led: "#fff1a8", caps: ["#ffffff", "#ffd23f", "#ff8a5c", "#ffe9c2"], odds: { common: 44, uncommon: 28, rare: 16, epic: 8, legendary: 3, mythic: 1 }, blurb: "Bawk bawk! Seven chicken prizes are hiding in here." },
  { id: "candy",  name: "Candy Crane",    emoji: "🍬", cost: 4,  theme: "candy",  grip: 0.86, luck: 5, body: "#ff7ac8", trim: "#7ae0ff", led: "#ffc2ec", caps: ["#ff7ac8", "#9be7ff", "#fff07a", "#c8a2ff", "#a8ffcf"], odds: { common: 40, uncommon: 28, rare: 18, epic: 9, legendary: 4, mythic: 1 }, blurb: "Sweet, sparkly and full of sugar-free surprises." },
  { id: "ocean",  name: "Ocean Grabber",  emoji: "🐙", cost: 5,  theme: "ocean",  grip: 0.8, luck: 5, body: "#1f8fd6", trim: "#5ff0e0", led: "#9ff6ff", caps: ["#4fd1ff", "#5ff0c0", "#ffffff", "#7aa8ff", "#ffb3c8"], odds: { common: 38, uncommon: 28, rare: 18, epic: 10, legendary: 4, mythic: 1.6, cosmic: 0.4 }, blurb: "Dive in for shells, pearls and a very huggable octopus." },
  { id: "jingle", name: "Jingle Claw",    emoji: "🎄", cost: 5,  theme: "xmas",   grip: 0.86, luck: 5, body: "#c8102e", trim: "#1d8a4a", led: "#fff3c4", caps: ["#e8283c", "#2fae5a", "#ffffff", "#ffd23f"], odds: { common: 36, uncommon: 28, rare: 19, epic: 10, legendary: 5, mythic: 1.6, cosmic: 0.4 }, blurb: "NEW for Christmas! Bells, gingerbread and a magical snow globe.", isNew: true },
  { id: "galaxy", name: "Galaxy Grabber", emoji: "🚀", cost: 8,  theme: "space",  grip: 0.7,  luck: 6, body: "#2b1f6b", trim: "#9a6bff", led: "#b6a0ff", caps: ["#9a6bff", "#4a7dff", "#ff6ad5", "#3ef0ff", "#ffffff"], odds: { common: 26, uncommon: 26, rare: 22, epic: 14, legendary: 7, mythic: 3.5, cosmic: 1.5 }, blurb: "Out-of-this-world prizes. A little trickier to grab!" },
  { id: "golden", name: "Golden Claw",    emoji: "👑", cost: 15, theme: "all",    grip: 0.62, luck: 7, body: "#2a2016", trim: "#ffcf4a", led: "#ffd77a", caps: ["#ffd23f", "#fff2b0", "#e0a800", "#ffffff"], odds: { rare: 40, epic: 30, legendary: 18, mythic: 8, cosmic: 4 }, blurb: "Fancy prizes from EVERY machine — Rare or better, every single time!" },
  { id: "rainbow",name: "Mega Rainbow",   emoji: "🌈", cost: 25, theme: "all",    grip: 0.56, luck: 7, body: "#ffffff", trim: "#ff5d8f", led: "#ffffff", caps: ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"], odds: { epic: 40, legendary: 30, mythic: 20, cosmic: 10 }, blurb: "The biggest, shiniest machine. Epic or better — and the best shot at Cosmic!", rainbow: true },
];
export const machineById = (id) => MACHINES.find((m) => m.id === id);

// --------------------------------------------------------------------------
//  Capsule prizes: [id, name, emoji, rarity, theme, play, model, blurb]
// --------------------------------------------------------------------------
const C = [
  // 🌞 toy box
  ["bouncy", "Super Bouncy Ball", "🔴", "common", "toy", "bounce", { k: "ball", c: ["#ff4a5a", "#ffffff"], pat: "stripe" }, "Boing! It bounces higher than you think."],
  ["mochi", "Squishy Mochi", "🍡", "uncommon", "toy", "squish", { k: "blob", c: ["#ffc2d6"], n: 1 }, "Soft, smooshy and always bounces back."],
  ["spinner", "Fidget Spinner", "🌀", "rare", "toy", "spin", { k: "spinner", c: ["#3d8bff", "#c0c8d8"] }, "Flick it and watch it go and go and go."],
  ["glowstar", "Glow Star", "⭐", "epic", "toy", "glow", { k: "star", c: ["#ffe066"], glow: true }, "Tap it to make it shine in every color."],
  ["robot", "Wind-Up Robot", "🤖", "legendary", "toy", "hop", { k: "robot", c: ["#c9d3e0", "#ff5a4a", "#3d8bff"] }, "Wind him up and he does a happy hop dance!"],
  ["crysheart", "Crystal Heart", "💎", "mythic", "toy", "glow", { k: "heart", c: ["#ff7ab0"], glass: true }, "A sparkly glass heart that glows with love."],
  ["unicorn", "Rainbow Unicorn", "🦄", "cosmic", "toy", "pet", { k: "critter", kind: "unicorn", c: ["#ffffff", "#ffd6f0", "#b18cff"] }, "The softest, most magical friend ever. Rub to pet!"],
  // 🐔 chickens
  ["chick", "Little Chick", "🐤", "common", "chick", "pet", { k: "critter", kind: "chick", c: ["#ffe066", "#fff3a8", "#ff9a3c"] }, "Peep peep! A fluffy little chick who loves pets."],
  ["rubberchk", "Rubber Chicken", "🐔", "uncommon", "chick", "music", { k: "critter", kind: "hen", c: ["#ffd84a", "#ffe98a", "#ff8a1a"], shiny: true }, "Tap it and it sings a silly SQUAWK song."],
  ["hen", "Henrietta Hen", "🐔", "rare", "chick", "pet", { k: "critter", kind: "hen", c: ["#ffffff", "#fff4e6", "#ff9a3c"] }, "A cozy hen plush who loves a good cuddle."],
  ["hophen", "Hop-Hop Hen", "🐓", "epic", "chick", "hop", { k: "critter", kind: "hen", c: ["#c8743a", "#f1c79a", "#ff9a3c"], key: true }, "Wind her up and she hops in happy circles!"],
  ["goldegg", "Golden Egg", "🥚", "legendary", "chick", "glow", { k: "egg", c: ["#ffd23f"] }, "A shiny golden egg. Tap it to make it glow!"],
  ["discochk", "Disco Chicken", "🪩", "mythic", "chick", "music", { k: "critter", kind: "hen", c: ["#ff6ad5", "#ffd6f5", "#ffd23f"], hat: "disco" }, "She dances and the lights go wild. Tap for a tune!"],
  ["cosmorooster", "Cosmic Rooster", "🐓", "cosmic", "chick", "glow", { k: "critter", kind: "rooster", c: ["#3a2a8a", "#b18cff", "#ffd23f"], holo: true }, "Made of stardust. Cock-a-doodle-WOW!"],
  // 🍬 candy
  ["gumball", "Giant Gumball", "🔵", "common", "candy", "bounce", { k: "ball", c: ["#4fb8ff", "#ffffff"], pat: "gloss" }, "A big glossy gumball that boings around."],
  ["lolly", "Swirl Lollipop", "🍭", "uncommon", "candy", "spin", { k: "lolly", c: ["#ff5d8f", "#ffffff", "#7ae0ff"] }, "Spin it to see the swirl go round."],
  ["donut", "Sprinkle Donut", "🍩", "rare", "candy", "spin", { k: "donut", c: ["#e8b06a", "#ff9ad5"] }, "Frosted, sprinkled and ready to spin."],
  ["cupcake", "Cupcake Pal", "🧁", "epic", "candy", "pet", { k: "cupcake", c: ["#ffb3d1", "#9be7ff", "#ff4a5a"] }, "A smiley cupcake who loves gentle pats."],
  ["gummybear", "Gummy Bear Buddy", "🧸", "legendary", "candy", "pet", { k: "critter", kind: "bear", c: ["#ff4a6a", "#ff8a9a", "#ff4a6a"], jelly: true }, "A see-through gummy bear that glows in the light."],
  ["cottoncloud", "Cotton Candy Cloud", "☁️", "mythic", "candy", "squish", { k: "blob", c: ["#ffc2ec", "#bfe8ff"], n: 7 }, "The fluffiest cloud. Squish it — it puffs right back!"],
  ["dreamlamp", "Sweet Dreams Lamp", "🌙", "cosmic", "candy", "glow", { k: "lamp", c: ["#ffd6f5", "#b18cff"], top: "moon" }, "A candy night-light that glows every color of the rainbow."],
  // 🐙 ocean
  ["shell", "Singing Seashell", "🐚", "common", "ocean", "music", { k: "shell", c: ["#ffd9c2", "#ff9a8a"] }, "Tap it to hear the ocean sing."],
  ["starfish", "Starfish Friend", "⭐", "uncommon", "ocean", "pet", { k: "star", c: ["#ff8a5c"], face: true, puffy: true }, "A happy starfish who loves belly rubs."],
  ["pearl", "Rainbow Pearl", "🫧", "rare", "ocean", "glow", { k: "pearl", c: ["#fff4fb", "#ffd6f0"] }, "Shimmers with every color, just like a real pearl."],
  ["octo", "Octopus Plush", "🐙", "epic", "ocean", "pet", { k: "critter", kind: "octo", c: ["#ff7ab0", "#ffc2dc", "#ff7ab0"] }, "Eight arms means eight times the hugs."],
  ["jelly", "Jellyfish Lamp", "🪼", "legendary", "ocean", "glow", { k: "jellyfish", c: ["#9be7ff", "#ff9ad5"] }, "A glowing jellyfish that drifts and shines."],
  ["whalebox", "Whale Music Box", "🐋", "mythic", "ocean", "music", { k: "musicbox", c: ["#4a7dff", "#ffe9c2"], top: "whale" }, "Tap to play a gentle ocean lullaby."],
  ["mermglobe", "Mermaid Snow Globe", "🧜", "cosmic", "ocean", "shake", { k: "globe", c: ["#4fd1ff", "#ffd23f"], inner: "tail", flake: "#ffffff" }, "Shake it for a swirl of sparkly bubbles."],
  // 🎄 Christmas
  ["bell", "Jingle Bell", "🔔", "common", "xmas", "music", { k: "bell", c: ["#ffcf4a", "#e8283c"] }, "Jingle jingle! Tap to ring it."],
  ["cane", "Candy Cane", "🍬", "uncommon", "xmas", "spin", { k: "cane", c: ["#ffffff", "#e8283c"] }, "Red and white and twirly all over."],
  ["ginger", "Gingerbread Buddy", "🍪", "rare", "xmas", "pet", { k: "ginger", c: ["#c47a3a", "#ffffff", "#e8283c"] }, "A smiley cookie friend with icing buttons."],
  ["snowman", "Hoppy Snowman", "⛄", "epic", "xmas", "hop", { k: "snowman", c: ["#ffffff", "#e8283c", "#ff8a1a"] }, "Wind him up and he hops through the snow!"],
  ["reindeer", "Reindeer Plush", "🦌", "legendary", "xmas", "pet", { k: "critter", kind: "reindeer", c: ["#a86a3a", "#f1d2b0", "#e8283c"] }, "A cuddly reindeer with a shiny red nose."],
  ["tree", "Twinkle Tree", "🎄", "mythic", "xmas", "glow", { k: "tree", c: ["#1d8a4a", "#ffd23f"] }, "Tap to make all the tiny lights twinkle."],
  ["northglobe", "North Star Snow Globe", "🌟", "cosmic", "xmas", "shake", { k: "globe", c: ["#bfe8ff", "#c8102e"], inner: "tree", flake: "#ffffff" }, "Shake it to make it snow on a tiny Christmas town!"],
  // 🚀 space
  ["planet", "Mini Planet", "🪐", "common", "space", "spin", { k: "planet", c: ["#ffb347", "#ffe9c2"] }, "A tiny planet with its own ring. Spin it!"],
  ["spaceslime", "Space Slime", "🟣", "uncommon", "space", "squish", { k: "slime", c: ["#9a6bff", "#3ef0ff"] }, "Stretchy, glittery, galaxy goo."],
  ["rocket", "Hop Rocket", "🚀", "rare", "space", "hop", { k: "rocket", c: ["#ffffff", "#ff4a5a", "#3d8bff"] }, "Wind it up for a bouncy blast-off dance."],
  ["alien", "Alien Pal", "👽", "epic", "space", "pet", { k: "critter", kind: "alien", c: ["#7be08a", "#c8ffd0", "#b18cff"] }, "A friendly alien who came all this way for pets."],
  ["ufo", "UFO Light", "🛸", "legendary", "space", "glow", { k: "ufo", c: ["#c0c8d8", "#3ef0ff"] }, "Tap to beam up the lights!"],
  ["moonbox", "Moon Music Box", "🌙", "mythic", "space", "music", { k: "musicbox", c: ["#2b1f6b", "#ffd23f"], top: "moon" }, "A dreamy space song in a little box."],
  ["galorb", "Galaxy Orb", "🔮", "cosmic", "space", "shake", { k: "globe", c: ["#2b1f6b", "#b18cff"], inner: "stars", flake: "#ffe066", orb: true }, "A whole galaxy in a glass ball. Shake it!"],
];

// --------------------------------------------------------------------------
//  🎟️ Ticket Counter — exactly 25 prizes: [id, name, emoji, rarity, price, play, model, blurb, tag?]
// --------------------------------------------------------------------------
const T = [
  ["t_ball", "Mega Bouncy Ball", "🟢", "common", 20, "bounce", { k: "ball", c: ["#4cd964", "#ffe066"], pat: "star" }, "Super boingy with little stars all over."],
  ["t_top", "Spinning Top", "🔺", "common", 25, "spin", { k: "top", c: ["#ff5d8f", "#ffe066"] }, "Give it a flick and watch it whirl."],
  ["t_kazoo", "Silly Kazoo", "🎺", "common", 30, "music", { k: "kazoo", c: ["#3d8bff", "#ffd23f"] }, "Bzzz-bzz-BZZZ! Tap to toot a tune."],
  ["t_wand", "Bubble Wand", "🫧", "common", 35, "shake", { k: "wand", c: ["#ff9ad5", "#9be7ff"] }, "Wave it around for a flurry of bubbles."],
  ["t_stress", "Cloud Stress Ball", "⚪", "uncommon", 50, "squish", { k: "blob", c: ["#ffffff", "#dfefff"], n: 5 }, "Squeeze, squeeze, ahhh. So calm."],
  ["t_glowband", "Glow Bracelet", "💫", "uncommon", 55, "glow", { k: "ring", c: ["#3ef0ff"] }, "Tap it to change its glow color."],
  ["t_yoyo", "Light-Up Yo-Yo", "🪀", "uncommon", 60, "spin", { k: "yoyo", c: ["#ff4a5a", "#ffffff"] }, "Spin it fast to make it sparkle."],
  ["t_chickwhistle", "Chicken Whistle", "🐣", "uncommon", 70, "music", { k: "critter", kind: "chick", c: ["#ffffff", "#fff4e6", "#ff9a3c"], shiny: true }, "Tap to play a peep-peep song!"],
  ["t_teddy", "Classic Teddy Bear", "🧸", "rare", 100, "pet", { k: "critter", kind: "bear", c: ["#b07a4a", "#ecc79a", "#e8283c"] }, "The softest, huggiest teddy at the counter."],
  ["t_penguin", "Wind-Up Penguin", "🐧", "rare", 110, "hop", { k: "critter", kind: "penguin", c: ["#2a3040", "#ffffff", "#ff9a1a"], key: true }, "Waddle waddle hop! Wind him up."],
  ["t_village", "Snowy Village Globe", "🏘️", "rare", 120, "shake", { k: "globe", c: ["#9be7ff", "#4a7dff"], inner: "house", flake: "#ffffff" }, "Shake it to make a cozy little snowstorm."],
  ["t_lightball", "Light-Up Ball", "🔆", "rare", 140, "bounce", { k: "ball", c: ["#b18cff", "#ffffff"], pat: "glow" }, "It lights up every time it bounces!"],
  ["t_bigchicken", "Giant Chicken Plush", "🐔", "epic", 200, "pet", { k: "critter", kind: "hen", c: ["#ffffff", "#fff4e6", "#ff9a3c"], big: true }, "The BIGGEST, fluffiest chicken. Give her lots of pets!"],
  ["t_disco", "Disco Ball", "🪩", "epic", 230, "spin", { k: "disco", c: ["#e8eef8"] }, "Spin it and the room fills with sparkles."],
  ["t_ballerina", "Ballerina Music Box", "🩰", "epic", 260, "music", { k: "musicbox", c: ["#ff9ad5", "#ffe9c2"], top: "dancer" }, "Tap to play a twirly little song."],
  ["t_lava", "Lava Lamp", "🌋", "epic", 280, "glow", { k: "lava", c: ["#ff5d8f", "#ffb347"] }, "Bloopy blobs float up and down. Tap for new colors!"],
  ["t_hollyglobe", "Holly Jolly Snow Globe", "🎄", "legendary", 400, "shake", { k: "globe", c: ["#e8283c", "#ffd23f"], inner: "santa", flake: "#ffffff" }, "NEW! Santa's sleigh in a snowy globe. Shake for a blizzard!", "xmas"],
  ["t_robodog", "Robot Puppy", "🐶", "legendary", 450, "hop", { k: "robot", c: ["#e6ecf5", "#3ef0ff", "#ff9ad5"], dog: true }, "Beep boop woof! Wind him up for a happy dance."],
  ["t_crown", "Crystal Crown", "👑", "legendary", 500, "glow", { k: "crown", c: ["#ffcf4a", "#ff7ab0"] }, "Fit for a royal claw champion."],
  ["t_dragon", "Friendly Dragon Plush", "🐲", "mythic", 700, "pet", { k: "critter", kind: "dragon", c: ["#4cd98a", "#d6ffe6", "#ffd23f"] }, "A gentle dragon who just wants snuggles."],
  ["t_sleigh", "Santa's Sleigh", "🛷", "mythic", 800, "hop", { k: "sleigh", c: ["#e8283c", "#ffcf4a"] }, "NEW! A jingly sleigh that hops along. Ho ho ho!", "xmas"],
  ["t_slimejar", "Rainbow Slime Jar", "🌈", "mythic", 900, "squish", { k: "slime", c: ["#ff5d8f", "#ffe066"], rainbow: true }, "Every color of slime, all swirled together."],
  ["t_trophy", "Golden Claw Trophy", "🏆", "cosmic", 1200, "glow", { k: "trophy", c: ["#ffcf4a"] }, "For the greatest claw champion in the whole world!"],
  ["t_galuni", "Galaxy Unicorn", "🦄", "cosmic", 1350, "pet", { k: "critter", kind: "unicorn", c: ["#3a2a8a", "#b18cff", "#ffd23f"], holo: true }, "A starry unicorn with a glowing horn."],
  ["t_piano", "Starlight Piano", "🎹", "cosmic", 1500, "music", { k: "piano", c: ["#1a1a2a", "#ffd23f"] }, "Tap to play a magical starry song."],
];

export const CAPSULE_PRIZES = C.map(([id, name, emoji, r, theme, play, m, blurb]) => ({ id, name, emoji, r, theme, play, m, blurb, src: "capsule" }));
export const TICKET_PRIZES = T.map(([id, name, emoji, r, price, play, m, blurb, tag]) => ({ id, name, emoji, r, price, play, m, blurb, tag, src: "ticket" }));
export const CATALOG = [...CAPSULE_PRIZES, ...TICKET_PRIZES];
export const prizeById = (id) => CATALOG.find((p) => p.id === id);
export const THEME_NAMES = { toy: "🌞 Toy Box", chick: "🐔 Chickens", candy: "🍬 Candy", ocean: "🐙 Ocean", xmas: "🎄 Christmas", space: "🚀 Space" };

// what's in a machine + which rarity a capsule holds
export const poolOf = (M) => CAPSULE_PRIZES.filter((p) => M.theme === "all" || p.theme === M.theme);
export function rollPrize(M, { golden = false } = {}) {
  const pool = poolOf(M);
  let odds = Object.entries(M.odds).filter(([r]) => pool.some((p) => p.r === r));
  if (golden) { const hi = odds.filter(([r]) => RARITIES[r].rank >= 3); odds = hi.length ? hi : [["epic", 1]]; }
  const total = odds.reduce((s, [, w]) => s + w, 0); let x = Math.random() * total, rar = odds[0][0];
  for (const [r, w] of odds) { x -= w; if (x <= 0) { rar = r; break; } }
  const opts = pool.filter((p) => p.r === rar); return opts[Math.floor(Math.random() * opts.length)];
}
export const oddsPct = (M) => { const t = Object.values(M.odds).reduce((a, b) => a + b, 0); return RARITY_IDS.filter((r) => M.odds[r]).map((r) => [r, (M.odds[r] / t) * 100]); };
