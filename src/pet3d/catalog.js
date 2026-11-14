// ==========================================================================
//  Emmy's Pet Pals — every pet, every rarity, every snack and every hat.
//
//  A species: { id, name, emo, rar (0-11), plan, ear, tail, face, extras[],
//  looks: [[main, accent, belly], ...], fav (food id), voice, blurb }
//  plan: quad (four paws) · bird (two feet + wings) · float (head + body, hovers) · whale · blob (one jiggly ball) · worm (a wiggly line of balls)
//  tex: rainbow · galaxy · stripes · bands · spots · hearts · candy · diamond   wear: a hat it always wears
// ==========================================================================

export const RARITIES = [
  { id: "common", name: "Common", color: "#9aa7b4" },
  { id: "uncommon", name: "Uncommon", color: "#4dbb5a" },
  { id: "rare", name: "Rare", color: "#4aa8ff" },
  { id: "super", name: "Super Rare", color: "#9a6bff" },
  { id: "epic", name: "Epic", color: "#ff6fae" },
  { id: "legendary", name: "Legendary", color: "#ffb000", shine: "goldshine" },
  { id: "mythic", name: "Mythic", color: "#ff5a4f", shine: "royalshine" },
  { id: "magical", name: "Magical", color: "#c94cff", shine: "magicshine" },
  { id: "cosmic", name: "Cosmic", color: "#3d3a9e", shine: "cosmicshine" },
  { id: "rainbow", name: "Rainbow", color: "#ff9a3c", shine: "infinityshine" },
  { id: "diamond", name: "Diamond", color: "#7fe3ff", shine: "diamondshine" },
  { id: "heavenly", name: "Heavenly", color: "#bfe8ff", shine: "heavenshine" },
];

export const SPECIES = [
  // ---- Common
  { id: "puppy", name: "Puppy", emo: "🐶", rar: 0, plan: "quad", ear: "floppy", tail: "wag", face: "nose", looks: [[0xf2c98f, 0xb97a45, 0xfff3e0], [0xffffff, 0x3a2a22, 0xfff6ec], [0x8a5a3a, 0x5a3a24, 0xf2d8bc]], fav: "bone", voice: "woof", blurb: "Wiggles its whole bottom when it sees you." },
  { id: "kitty", name: "Kitty", emo: "🐱", rar: 0, plan: "quad", ear: "pointy", tail: "long", face: "cat", looks: [[0xffb26b, 0xe8893a, 0xfff1de], [0x9aa3b5, 0x6d7488, 0xf3f3f8], [0x3b3340, 0x2a242e, 0xf6efe8]], fav: "fish", voice: "meow", blurb: "Purrs like a tiny motor boat." },
  { id: "bunny", name: "Bunny", emo: "🐰", rar: 0, plan: "quad", ear: "long", tail: "puff", face: "cat", looks: [[0xffffff, 0xffc1d6, 0xfff6fa], [0xd7b48c, 0xb08a62, 0xfff1de], [0xb9b2c4, 0x8f87a0, 0xf6f2fb]], fav: "carrot", voice: "squeak", blurb: "Does a happy hop called a binky!" },
  { id: "chicken", name: "Chicken", emo: "🐔", rar: 0, plan: "bird", tail: "fan", face: "bird", extras: ["comb"], looks: [[0xfff8ec, 0xf0e2c8, 0xfffdf6], [0xc8743a, 0xa0552a, 0xe8a06a], [0xf2c46a, 0xd9a23f, 0xffe2a0]], fav: "corn", voice: "bawk", blurb: "Bawk! The best pet in the whole world." },
  // ---- Uncommon
  { id: "hamster", name: "Hamster", emo: "🐹", rar: 1, plan: "quad", ear: "round", tail: "none", face: "cat", extras: ["cheeks"], looks: [[0xf6c27a, 0xe0a050, 0xfff6e6], [0xf3f0ea, 0xd9cfc2, 0xffffff]], fav: "seeds", voice: "squeak", blurb: "Keeps snacks in its squishy cheeks." },
  { id: "duckling", name: "Duckling", emo: "🐥", rar: 1, plan: "bird", tail: "stub", face: "bird", extras: ["duckbill"], looks: [[0xffe066, 0xffc21a, 0xfff2a8]], fav: "seeds", voice: "peep", blurb: "Follows you everywhere. Peep peep!" },
  { id: "piggy", name: "Piggy", emo: "🐷", rar: 1, plan: "quad", ear: "pointy", tail: "curly", face: "pig", looks: [[0xffb6c9, 0xff8fb0, 0xffd6e2]], fav: "apple", voice: "oink", blurb: "Loves rolling in flowers (not mud)." },
  { id: "froggy", name: "Froggy", emo: "🐸", rar: 1, plan: "quad", ear: "none", tail: "none", face: "frog", extras: ["eyebumps"], looks: [[0x7fd36a, 0x4fae45, 0xe9ffc8], [0x8fd8ff, 0x4fa8e0, 0xe4f7ff]], fav: "berry", voice: "ribbit", blurb: "Ribbit! Can jump really, really high." },
  // ---- Rare
  { id: "fox", name: "Fox", emo: "🦊", rar: 2, plan: "quad", ear: "pointy", tail: "fluffy", face: "nose", looks: [[0xff8a3c, 0x3a2a22, 0xfff6ec], [0xf3f3f8, 0xa9b4c8, 0xffffff]], fav: "berry", voice: "yip", blurb: "A clever fox with the floofiest tail." },
  { id: "panda", name: "Panda", emo: "🐼", rar: 2, plan: "quad", ear: "round", tail: "puff", face: "panda", looks: [[0xffffff, 0x2f2a33, 0xffffff]], fav: "bamboo", voice: "squeak", blurb: "Munches bamboo and does slow somersaults." },
  { id: "penguin", name: "Penguin", emo: "🐧", rar: 2, plan: "bird", tail: "stub", face: "mask", extras: ["flippers"], looks: [[0x34384a, 0x23263a, 0xffffff]], fav: "fish", voice: "peep", blurb: "Waddles in its own little tuxedo." },
  { id: "bootchicken", name: "Rain Boot Chicken", emo: "🐔", rar: 2, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "boots"], looks: [[0xfff8ec, 0xf0e2c8, 0xfffdf6], [0xffb3d1, 0xff86b3, 0xffe1ec]], fav: "corn", voice: "bawk", blurb: "Never goes anywhere without its rain boots." },
  // ---- Super Rare
  { id: "otter", name: "Otter", emo: "🦦", rar: 3, plan: "quad", ear: "tiny", tail: "flat", face: "nose", extras: ["whiskers"], looks: [[0xa0704a, 0x7a5232, 0xf2d8bc]], fav: "fish", voice: "squeak", blurb: "Holds hands with friends so it never floats away." },
  { id: "hedgehog", name: "Hedgehog", emo: "🦔", rar: 3, plan: "quad", ear: "tiny", tail: "none", face: "nose", extras: ["spikes"], looks: [[0xf2d6b0, 0x8a6244, 0xfff1de]], fav: "berry", voice: "squeak", blurb: "Spiky on top, super soft underneath." },
  { id: "llama", name: "Llama", emo: "🦙", rar: 3, plan: "quad", ear: "llama", tail: "puff", face: "cat", neck: true, looks: [[0xfff3df, 0xe8d2b0, 0xffffff], [0xd9b08a, 0xb98e66, 0xf2dcc4]], fav: "apple", voice: "hum", blurb: "Hums a happy little hum." },
  { id: "sloth", name: "Sloth", emo: "🦥", rar: 3, plan: "quad", ear: "none", tail: "none", face: "sloth", looks: [[0xb59a7a, 0x8a7258, 0xf0e2cc]], fav: "apple", voice: "hum", blurb: "Gives the slowest, longest hugs." },
  // ---- Epic
  { id: "capybara", name: "Capybara", emo: "🦫", rar: 4, plan: "quad", ear: "tiny", tail: "none", face: "nose", extras: ["orange"], looks: [[0xb0835a, 0x8a6240, 0xc9a07a]], fav: "apple", voice: "hum", blurb: "The calmest friend. Wears an orange as a hat." },
  { id: "redpanda", name: "Red Panda", emo: "🐾", rar: 4, plan: "quad", ear: "pointy", tail: "fluffy", face: "nose", extras: ["tailrings"], looks: [[0xd8582e, 0x3a2420, 0xfff2e6]], fav: "bamboo", voice: "squeak", blurb: "Stands up tall to look extra big and cute." },
  { id: "axolotl", name: "Axolotl", emo: "🩷", rar: 4, plan: "quad", ear: "none", tail: "long", face: "frog", extras: ["gills"], looks: [[0xffb6d5, 0xff6fae, 0xffe0ee], [0xd8c2ff, 0xb39aff, 0xf2eaff]], fav: "berry", voice: "bubble", blurb: "Always smiling. Has frilly gills like a crown." },
  { id: "discochicken", name: "Disco Chicken", emo: "🪩", rar: 4, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "shades", "afro"], looks: [[0xd8c2ff, 0xb39aff, 0xf2eaff], [0xb8f0d4, 0x7fe3c4, 0xe8fff4]], fav: "corn", voice: "bawk", blurb: "Bawk and roll! Never stops dancing." },
  // ---- Legendary
  { id: "unicorn", name: "Unicorn", emo: "🦄", rar: 5, plan: "quad", ear: "pointy", tail: "mane", face: "cat", extras: ["horn", "mane"], looks: [[0xffffff, 0xffc1e3, 0xffffff], [0xffe0f0, 0xc99cff, 0xfff6fa]], fav: "cake", voice: "chime", blurb: "Its horn sparkles when it's happy (always)." },
  { id: "dragon", name: "Baby Dragon", emo: "🐲", rar: 5, plan: "quad", ear: "horns", tail: "dragon", face: "nose", extras: ["batwings", "backspikes"], looks: [[0x7fd36a, 0xffd23f, 0xe9ffc8], [0x8fb8ff, 0xffb3d1, 0xe4f0ff]], fav: "cake", voice: "roar", blurb: "Its tiny roar sounds like a hiccup." },
  { id: "narwhal", name: "Narwhal", emo: "🐋", rar: 5, plan: "whale", face: "cat", extras: ["tusk"], looks: [[0x9fc8ff, 0x6f9fe0, 0xeaf4ff]], fav: "fish", voice: "bubble", blurb: "The unicorn of the sea floats around your yard!" },
  { id: "goldchicken", name: "Golden Chicken", emo: "🐔", rar: 5, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "gold"], looks: [[0xffcf3a, 0xf0a800, 0xffe680]], fav: "corn", voice: "bawk", blurb: "Shiny from beak to toes. Lays golden giggles." },
  // ---- Mythic
  { id: "phoenix", name: "Phoenix Chick", emo: "🐦‍🔥", rar: 6, plan: "bird", tail: "flame", face: "bird", extras: ["crest", "glow"], looks: [[0xff8a3c, 0xffd23f, 0xffe2a0]], fav: "berry", voice: "chime", blurb: "Glows warm like a cozy campfire." },
  { id: "pegapup", name: "Pegasus Pup", emo: "🐶", rar: 6, plan: "quad", ear: "floppy", tail: "wag", face: "nose", extras: ["wings"], looks: [[0xfff6fa, 0xc9d8ff, 0xffffff], [0xffe0b0, 0xffb3d1, 0xfff6ec]], fav: "bone", voice: "woof", blurb: "A puppy with wings! Does loop-the-loops." },
  { id: "merkitty", name: "Mer-Kitty", emo: "🧜", rar: 6, plan: "float", ear: "pointy", tail: "fishtail", face: "cat", looks: [[0xffd0e4, 0x5fd3c4, 0xfff0f6], [0xd8c2ff, 0x7ab8ff, 0xf2eaff]], fav: "fish", voice: "meow", blurb: "Half kitty, half fishy, all cuddles." },
  // ---- Cosmic
  { id: "spacebunny", name: "Space Bunny", emo: "🚀", rar: 8, plan: "quad", ear: "long", tail: "puff", face: "cat", extras: ["helmet", "starspots"], looks: [[0xe8e4ff, 0x9a8cff, 0xffffff]], fav: "carrot", voice: "beep", blurb: "Hopped all the way here from the moon." },
  { id: "starwhale", name: "Star Whale", emo: "🌌", rar: 8, plan: "whale", face: "cat", extras: ["starspots", "glow"], tex: "galaxy", looks: [[0x3d3a9e, 0x6a5cff, 0xc9c2ff]], fav: "cake", voice: "hum", blurb: "Swims through the sky. Sings star songs." },
  { id: "moonmoth", name: "Moon Moth", emo: "🦋", rar: 8, plan: "float", ear: "antennae", tail: "none", face: "cat", extras: ["mothwings", "fluff"], looks: [[0xc8f0ff, 0x9fd8ff, 0xffffff], [0xfff0b8, 0xffd0e4, 0xffffff]], fav: "berry", voice: "chime", blurb: "Super fluffy and glows in the moonlight." },
  // ---- Rainbow
  { id: "rainbowllama", name: "Rainbow Llama", emo: "🌈", rar: 9, plan: "quad", ear: "llama", tail: "puff", face: "cat", neck: true, tex: "rainbow", looks: [[0xffffff, 0xffc1e3, 0xffffff]], fav: "cake", voice: "hum", blurb: "Every hum makes a little rainbow." },
  { id: "rainbowchicken", name: "Rainbow Chicken", emo: "🐔", rar: 9, plan: "bird", tail: "fan", face: "bird", extras: ["comb"], tex: "rainbow", looks: [[0xffffff, 0xff86b3, 0xffffff]], fav: "corn", voice: "bawk", blurb: "The most colorful bawk you ever heard!" },
  { id: "rainbowkitty", name: "Rainbow Kitty", emo: "🐱", rar: 9, plan: "quad", ear: "pointy", tail: "long", face: "cat", tex: "rainbow", looks: [[0xffffff, 0xc99cff, 0xffffff]], fav: "fish", voice: "meow", blurb: "Purrs in seven colors." },
  // ---- Heavenly
  { id: "angelchicken", name: "Angel Chicken", emo: "😇", rar: 11, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "halo", "wings", "glow"], looks: [[0xffffff, 0xfff3c4, 0xffffff]], fav: "cake", voice: "chime", blurb: "A chicken from the clouds. Bawk-lelujah!" },
  { id: "cloudpuppy", name: "Cloud Puppy", emo: "☁️", rar: 11, plan: "quad", ear: "floppy", tail: "puff", face: "nose", extras: ["cloud", "halo", "glow"], looks: [[0xffffff, 0xe4f2ff, 0xffffff]], fav: "cake", voice: "woof", blurb: "Made of the softest cloud fluff ever." },
  { id: "sunbunny", name: "Sunshine Bunny", emo: "☀️", rar: 11, plan: "quad", ear: "long", tail: "puff", face: "cat", extras: ["sunrays", "halo", "glow"], looks: [[0xfff2a8, 0xffd23f, 0xfffbe0]], fav: "carrot", voice: "chime", blurb: "Brings sunshine to every day." },
  // ==== …and 64 more friends ===============================================
  // ---- Common
  { id: "mouse", name: "Mouse", emo: "🐭", rar: 0, plan: "quad", ear: "big", tail: "long", face: "cat", looks: [[0xd9d4dc, 0xffb3c8, 0xf6f2f8], [0xc8a582, 0xffb3c8, 0xf2e2d0]], fav: "seeds", voice: "squeak", blurb: "Tiny squeaks, giant hugs." },
  { id: "sheep", name: "Sheep", emo: "🐑", rar: 0, plan: "quad", ear: "floppy", tail: "puff", face: "plain", extras: ["wool"], looks: [[0xfffaf0, 0x8a7a80, 0xffffff], [0xffe0ec, 0xc87a98, 0xffffff]], fav: "leaf", voice: "baa", blurb: "Soft as a cloud. Baaa!" },
  { id: "turtle", name: "Turtle", emo: "🐢", rar: 0, plan: "quad", ear: "none", tail: "stub", face: "plain", extras: ["shell"], looks: [[0x9fdc7a, 0x5fa24a, 0xe9ffc8]], fav: "berry", voice: "hum", blurb: "Slow and steady wins the cuddle." },
  { id: "chick", name: "Chick", emo: "🐤", rar: 0, plan: "bird", tail: "stub", face: "bird", extras: ["fluff"], looks: [[0xffe066, 0xffc21a, 0xfff2a8]], fav: "seeds", voice: "peep", blurb: "A teeny fluffball that peeps a lot." },
  { id: "guineapig", name: "Guinea Pig", emo: "🐹", rar: 0, plan: "quad", ear: "tiny", tail: "none", face: "cat", extras: ["patch"], looks: [[0xffe6c8, 0x8a5a3a, 0xffffff], [0xf3f0ea, 0xff9a3c, 0xffffff]], fav: "carrot", voice: "wheek", blurb: "Wheeks with joy when you come home." },
  { id: "goldfish", name: "Goldfish", emo: "🐠", rar: 0, plan: "whale", face: "plain", looks: [[0xff9a3c, 0xffd23f, 0xffe0b0], [0xfff2e0, 0xff7a4a, 0xffffff]], fav: "kibble", voice: "bubble", blurb: "Floats around blowing bubble kisses." },
  { id: "ladybug", name: "Ladybug", emo: "🐞", rar: 0, plan: "float", ear: "antennae", tail: "none", face: "plain", tex: "spots", extras: ["tinywings"], looks: [[0xff5a5f, 0x2a2238, 0xff8a8a]], fav: "leaf", voice: "buzz", blurb: "Lucky spots for a lucky friend!" },
  { id: "silkie", name: "Fluffy Chicken", emo: "🐔", rar: 0, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "puffy"], looks: [[0xffffff, 0xf2eee8, 0xffffff], [0x4a4048, 0x3a3038, 0x6a6068]], fav: "corn", voice: "bawk", blurb: "A chicken that looks like a cotton ball!" },
  // ---- Uncommon
  { id: "cow", name: "Cow", emo: "🐮", rar: 1, plan: "quad", ear: "floppy", tail: "long", face: "pig", tex: "spots", extras: ["smallhorns"], looks: [[0xffffff, 0x3a3038, 0xffd6e2], [0xf2d8b8, 0x8a5a3a, 0xffd6e2]], fav: "leaf", voice: "moo", blurb: "Moo! Makes the creamiest hugs." },
  { id: "goat", name: "Goat", emo: "🐐", rar: 1, plan: "quad", ear: "floppy", tail: "stub", face: "cat", extras: ["goathorns", "beard"], looks: [[0xf2ebe0, 0xa08a70, 0xffffff], [0xb08a6a, 0x5a4030, 0xf2e2d0]], fav: "apple", voice: "baa", blurb: "Climbs on everything — including you!" },
  { id: "raccoon", name: "Raccoon", emo: "🦝", rar: 1, plan: "quad", ear: "pointy", tail: "fluffy", face: "raccoon", looks: [[0xa8a4b0, 0x3a3440, 0xe8e4ec]], fav: "berry", voice: "squeak", blurb: "A little bandit who only steals hearts." },
  { id: "squirrel", name: "Squirrel", emo: "🐿️", rar: 1, plan: "quad", ear: "pointy", tail: "bushy", face: "nose", looks: [[0xd8804a, 0xf2c8a0, 0xfff1de], [0x9a9aa8, 0xd8d8e0, 0xffffff]], fav: "seeds", voice: "squeak", blurb: "Hides acorns, finds friends." },
  { id: "bee", name: "Bumble Bee", emo: "🐝", rar: 1, plan: "float", ear: "antennae", tail: "none", face: "plain", tex: "bands", extras: ["tinywings"], looks: [[0xffd23f, 0x3a2a30, 0xfff2a8]], fav: "cake", voice: "buzz", blurb: "Buzz buzz! Gives the sweetest honey hugs." },
  { id: "snail", name: "Snail", emo: "🐌", rar: 1, plan: "blob", ear: "antennae", face: "plain", extras: ["snailshell"], looks: [[0xc8f0b0, 0xff9ec7, 0xe9ffd8], [0xffe0b0, 0x9a8cff, 0xfff4e0]], fav: "leaf", voice: "bubble", blurb: "Slow, shiny and super sweet." },
  { id: "owl", name: "Owl", emo: "🦉", rar: 1, plan: "bird", ear: "tufts", tail: "fan", face: "owl", looks: [[0xb08a6a, 0x8a6448, 0xf2e2d0], [0xe8e0f0, 0xb8a8d0, 0xffffff]], fav: "berry", voice: "hoot", blurb: "Hoo loves you? Hoo does!" },
  { id: "caterpillar", name: "Caterpillar", emo: "🐛", rar: 1, plan: "worm", ear: "antennae", face: "plain", looks: [[0x8fe07a, 0xffd23f, 0xd8ffc8], [0xb39aff, 0xffb3d1, 0xe8deff]], fav: "leaf", voice: "squeak", blurb: "Wiggles everywhere on lots of tiny feet." },
  // ---- Rare
  { id: "koala", name: "Koala", emo: "🐨", rar: 2, plan: "quad", ear: "fluffy", tail: "none", face: "nose", looks: [[0xa8a8b8, 0xffffff, 0xe8e8f0]], fav: "leaf", voice: "hum", blurb: "The sleepiest, huggiest friend." },
  { id: "deer", name: "Deer", emo: "🦌", rar: 2, plan: "quad", ear: "pointy", tail: "puff", face: "nose", extras: ["antlers", "dots"], looks: [[0xc8885a, 0x8a5a3a, 0xfff1de]], fav: "leaf", voice: "chime", blurb: "Bounces like it has springs in its hooves." },
  { id: "seal", name: "Seal", emo: "🦭", rar: 2, plan: "whale", face: "nose", looks: [[0xc8ccd8, 0x9aa0b0, 0xf2f2f8], [0xffffff, 0xd8e0f0, 0xffffff]], fav: "fish", voice: "arf", blurb: "Claps its flippers when it sees you!" },
  { id: "parrot", name: "Parrot", emo: "🦜", rar: 2, plan: "bird", tail: "fan", face: "bird", extras: ["crest"], looks: [[0x4dc98a, 0xff5a5f, 0xffe066], [0x4aa8ff, 0xffd23f, 0xbfe8ff]], fav: "berry", voice: "squawk", blurb: "Says 'I love you!' over and over." },
  { id: "octopus", name: "Octopus", emo: "🐙", rar: 2, plan: "float", ear: "none", tail: "none", face: "plain", extras: ["tentacles"], looks: [[0xff9ec7, 0xff6fae, 0xffe0ee], [0xb39aff, 0x8a6bff, 0xe8deff]], fav: "fish", voice: "bubble", blurb: "Eight arms means eight hugs at once!" },
  { id: "dalmatian", name: "Dalmatian", emo: "🐕", rar: 2, plan: "quad", ear: "floppy", tail: "wag", face: "nose", tex: "spots", looks: [[0xffffff, 0x2a2228, 0xffffff]], fav: "bone", voice: "woof", blurb: "Spotty, dotty and full of love." },
  { id: "slime", name: "Jelly Slime", emo: "🟢", rar: 2, plan: "blob", face: "plain", looks: [[0x8fe07a, 0x5fbf5a, 0xd8ffc8], [0x8fd8ff, 0x4aa8ff, 0xe4f7ff]], fav: "cake", voice: "bubble", blurb: "Jiggly, wiggly and always happy." },
  // ---- Super Rare
  { id: "tiger", name: "Tiger Cub", emo: "🐯", rar: 3, plan: "quad", ear: "round", tail: "long", face: "nose", tex: "stripes", looks: [[0xff9a3c, 0x3a2420, 0xfff1de], [0xffffff, 0x3a3040, 0xffffff]], fav: "fish", voice: "roar", blurb: "A tiny tiger with a great big purr." },
  { id: "cassowary", name: "Cassowary", emo: "🦤", rar: 3, plan: "bird", tail: "none", face: "bird", head: 0x5fb8ff, extras: ["casque", "wattle", "shaggy", "birdneck", "longlegs"], looks: [[0x2f2a36, 0x3a3444, 0x4a4454], [0x5a4a6a, 0x6a5a7a, 0x7a6a8a]], fav: "berry", voice: "boom", blurb: "A big fluffy bird with a blue neck and a helmet. Gives the tallest hugs!" },
  { id: "elephant", name: "Elephant", emo: "🐘", rar: 3, plan: "quad", ear: "big", tail: "long", face: "plain", extras: ["trunk"], looks: [[0xb8c0d8, 0x9aa4c0, 0xe0e6f4], [0xffc1dc, 0xff9ec7, 0xffe6f0]], fav: "apple", voice: "toot", blurb: "Gives the best trunk hugs." },
  { id: "giraffe", name: "Giraffe", emo: "🦒", rar: 3, plan: "quad", ear: "llama", tail: "long", face: "nose", neck: true, tex: "spots", extras: ["ossicones"], looks: [[0xffd27a, 0xb5764a, 0xfff1de]], fav: "leaf", voice: "hum", blurb: "Can see your smile from way up high." },
  { id: "flamingo", name: "Flamingo", emo: "🦩", rar: 3, plan: "bird", tail: "stub", face: "bird", extras: ["longlegs"], looks: [[0xff9ec7, 0xff6fae, 0xffd6e8]], fav: "berry", voice: "squawk", blurb: "Stands on one leg and dances on two." },
  { id: "chefchicken", name: "Chef Chicken", emo: "🐔", rar: 3, plan: "bird", tail: "fan", face: "bird", extras: ["comb"], wear: "chef", looks: [[0xfff8ec, 0xf0e2c8, 0xfffdf6], [0xc8743a, 0xa0552a, 0xe8a06a]], fav: "cake", voice: "bawk", blurb: "Bakes you cookies. Bawk appétit!" },
  // ---- Epic
  { id: "lion", name: "Lion Cub", emo: "🦁", rar: 4, plan: "quad", ear: "round", tail: "long", face: "nose", extras: ["lionmane"], looks: [[0xffc86a, 0xd8803a, 0xfff1de]], fav: "fish", voice: "roar", blurb: "Roars like a teeny kitten." },
  { id: "polarbear", name: "Polar Bear", emo: "🐻‍❄️", rar: 4, plan: "quad", ear: "round", tail: "puff", face: "nose", extras: ["scarf"], looks: [[0xffffff, 0xeef2ff, 0xffffff]], fav: "fish", voice: "hum", blurb: "Comes with its own cozy scarf." },
  { id: "pufferfish", name: "Pufferfish", emo: "🐡", rar: 4, plan: "blob", face: "plain", extras: ["softspikes", "fins"], looks: [[0xffe066, 0xffb000, 0xfff2a8], [0xbfe8ff, 0x6fb8ff, 0xffffff]], fav: "fish", voice: "bubble", blurb: "Puffs up when it's excited (which is always)." },
  { id: "toucan", name: "Toucan", emo: "🐦", rar: 4, plan: "bird", tail: "fan", face: "mask", extras: ["bigbeak"], looks: [[0x2f2a33, 0x23202a, 0xffffff]], fav: "berry", voice: "squawk", blurb: "Its giant beak is perfect for kisses." },
  { id: "dolphin", name: "Dolphin", emo: "🐬", rar: 4, plan: "whale", face: "cat", extras: ["dorsal"], looks: [[0x8fb8e8, 0x6f98d0, 0xeaf4ff], [0xffb3d1, 0xff86b3, 0xfff0f6]], fav: "fish", voice: "squeak", blurb: "Does flips just to make you smile." },
  { id: "superchicken", name: "Super Chicken", emo: "🦸", rar: 4, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "cape"], looks: [[0xfff8ec, 0xff5a5f, 0xfffdf6]], fav: "corn", voice: "bawk", blurb: "Here to save the day… with cuddles!" },
  // ---- Legendary
  { id: "griffin", name: "Griffin", emo: "🦅", rar: 5, plan: "quad", ear: "tufts", tail: "long", face: "bird", extras: ["wings", "beak"], looks: [[0xffd27a, 0xffffff, 0xfff1de]], fav: "fish", voice: "squawk", blurb: "Half eagle, half kitty, all heart." },
  { id: "kitsune", name: "Kitsune", emo: "🦊", rar: 5, plan: "quad", ear: "pointy", tail: "ninetails", face: "cat", extras: ["glow"], looks: [[0xffffff, 0xff9ec7, 0xffffff], [0xffd27a, 0xff6f4a, 0xfff1de]], fav: "berry", voice: "yip", blurb: "A magic fox with lots and lots of tails." },
  { id: "royalcorgi", name: "Royal Corgi", emo: "👑", rar: 5, plan: "quad", ear: "pointy", tail: "puff", face: "nose", wear: "crown", looks: [[0xf2a860, 0xffffff, 0xffffff]], fav: "bone", voice: "woof", blurb: "Rules the yard with kindness." },
  { id: "fairybunny", name: "Fairy Bunny", emo: "🧚", rar: 5, plan: "quad", ear: "long", tail: "puff", face: "cat", extras: ["fairywings", "glow"], looks: [[0xffe6f6, 0xc99cff, 0xffffff]], fav: "carrot", voice: "chime", blurb: "Sprinkles fairy dust when it hops." },
  { id: "icepenguin", name: "Ice Crown Penguin", emo: "🐧", rar: 5, plan: "bird", tail: "stub", face: "mask", extras: ["flippers", "icecrown"], looks: [[0x8fc8ff, 0x5f98e0, 0xffffff]], fav: "fish", voice: "peep", blurb: "Wears a crown made of sparkly ice." },
  // ---- Mythic
  { id: "merpup", name: "Mer-Pup", emo: "🧜", rar: 6, plan: "float", ear: "floppy", tail: "fishtail", face: "nose", looks: [[0xf2c98f, 0x5fd3c4, 0xfff3e0]], fav: "fish", voice: "woof", blurb: "Woofs little bubbles under the sea." },
  { id: "flowerfawn", name: "Flower Fawn", emo: "🌸", rar: 6, plan: "quad", ear: "pointy", tail: "puff", face: "nose", extras: ["antlers", "flowercrown", "dots"], looks: [[0xffc8a0, 0xff9ec7, 0xfff1de]], fav: "leaf", voice: "chime", blurb: "Flowers bloom wherever it walks." },
  { id: "dragonchicken", name: "Dragon Chicken", emo: "🐉", rar: 6, plan: "bird", ear: "horns", tail: "fan", face: "bird", extras: ["comb", "batwings"], looks: [[0x7fd36a, 0xffd23f, 0xe9ffc8], [0xff8a6b, 0xffd23f, 0xffe0c8]], fav: "corn", voice: "bawk", blurb: "Breathes warm hugs instead of fire." },
  { id: "jadeturtle", name: "Jade Turtle", emo: "🐢", rar: 6, plan: "quad", ear: "none", tail: "stub", face: "plain", extras: ["shell", "glow", "gem"], looks: [[0x7fe3c4, 0x2fa88a, 0xd8fff0]], fav: "berry", voice: "hum", blurb: "Its glowing shell brings good luck." },
  { id: "snowowl", name: "Snow Spirit Owl", emo: "🦉", rar: 6, plan: "bird", ear: "tufts", tail: "fan", face: "owl", extras: ["glow", "starspots"], looks: [[0xffffff, 0xd8e8ff, 0xffffff]], fav: "berry", voice: "hoot", blurb: "Sees magic in every snowflake." },
  // ---- Magical
  { id: "wizardcat", name: "Wizard Cat", emo: "🧙", rar: 7, plan: "quad", ear: "pointy", tail: "long", face: "cat", wear: "wizard", extras: ["starspots"], looks: [[0x3b3340, 0x9a6bff, 0xf6efe8], [0xffffff, 0x6a5cff, 0xffffff]], fav: "fish", voice: "meow", blurb: "Says magic words like 'meow-bracadabra'." },
  { id: "fairydragon", name: "Fairy Dragon", emo: "🐲", rar: 7, plan: "quad", ear: "horns", tail: "dragon", face: "nose", extras: ["fairywings", "backspikes"], looks: [[0xffc1e3, 0xc99cff, 0xfff0f6], [0xbfe8ff, 0x8fe3a0, 0xffffff]], fav: "cake", voice: "roar", blurb: "Tiny, sparkly and extra snuggly." },
  { id: "candypony", name: "Candy Pony", emo: "🍭", rar: 7, plan: "quad", ear: "pointy", tail: "mane", face: "cat", tex: "candy", extras: ["mane"], looks: [[0xffffff, 0xff6fae, 0xffffff]], fav: "cake", voice: "neigh", blurb: "Smells like cotton candy!" },
  { id: "potionslime", name: "Potion Slime", emo: "🧪", rar: 7, plan: "blob", face: "plain", extras: ["glow", "sparkles"], looks: [[0xc99cff, 0x9a6bff, 0xf2eaff], [0xff9ec7, 0xff6fae, 0xffe0ee]], fav: "berry", voice: "bubble", blurb: "A bubbly potion that turned into a pet." },
  { id: "starowl", name: "Star Owl", emo: "🌟", rar: 7, plan: "bird", ear: "tufts", tail: "fan", face: "owl", tex: "galaxy", extras: ["starspots", "glow"], looks: [[0x3d3a9e, 0x6a5cff, 0xc9c2ff]], fav: "berry", voice: "hoot", blurb: "Knows the name of every star." },
  { id: "sparklechicken", name: "Sparkle Chicken", emo: "✨", rar: 7, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "glow", "sparkles"], looks: [[0xffe0f0, 0xffb3d1, 0xffffff]], fav: "corn", voice: "bawk", blurb: "Leaves a little trail of glitter." },
  { id: "bubblewhale", name: "Bubble Whale", emo: "🫧", rar: 7, plan: "whale", face: "cat", extras: ["glow", "sparkles"], looks: [[0xbff0ff, 0x8fd8ff, 0xffffff]], fav: "fish", voice: "bubble", blurb: "Floats on a cloud of bubbles." },
  // ---- Cosmic
  { id: "alienpup", name: "Alien Pup", emo: "👽", rar: 8, plan: "quad", ear: "antennae", tail: "wag", face: "nose", extras: ["glow"], looks: [[0x9fe87a, 0x6fc85a, 0xe0ffd0], [0xc9b8ff, 0x9a8cff, 0xf0eaff]], fav: "cake", voice: "beep", blurb: "From a planet made of belly rubs." },
  { id: "cometkitty", name: "Comet Kitty", emo: "☄️", rar: 8, plan: "quad", ear: "pointy", tail: "flame", face: "cat", tex: "galaxy", extras: ["starspots"], looks: [[0x3d3a9e, 0x6a5cff, 0xc9c2ff]], fav: "fish", voice: "meow", blurb: "Zooms across the sky with a sparkly tail." },
  { id: "astrochicken", name: "Astro Chicken", emo: "👩‍🚀", rar: 8, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "helmet"], looks: [[0xfff8ec, 0x9a8cff, 0xffffff]], fav: "corn", voice: "bawk", blurb: "The first chicken on the moon!" },
  // ---- Rainbow
  { id: "rainbowdragon", name: "Rainbow Dragon", emo: "🐉", rar: 9, plan: "quad", ear: "horns", tail: "dragon", face: "nose", tex: "rainbow", extras: ["batwings", "backspikes"], looks: [[0xffffff, 0xffc1e3, 0xffffff]], fav: "cake", voice: "roar", blurb: "Paints rainbows across the sky." },
  { id: "rainbowslime", name: "Rainbow Slime", emo: "🌈", rar: 9, plan: "blob", face: "plain", tex: "rainbow", extras: ["glow"], looks: [[0xffffff, 0xff86b3, 0xffffff]], fav: "cake", voice: "bubble", blurb: "A jiggly rainbow you can hug." },
  { id: "rainbowpuppy", name: "Rainbow Puppy", emo: "🌈", rar: 9, plan: "quad", ear: "floppy", tail: "wag", face: "nose", tex: "rainbow", looks: [[0xffffff, 0xffc1e3, 0xffffff]], fav: "bone", voice: "woof", blurb: "Wags its tail in every color." },
  // ---- Diamond
  { id: "diamondkitty", name: "Diamond Kitty", emo: "💎", rar: 10, plan: "quad", ear: "pointy", tail: "long", face: "cat", tex: "diamond", extras: ["gem", "sparkles"], looks: [[0xffffff, 0xbff0ff, 0xffffff]], fav: "fish", voice: "meow", blurb: "Shines brighter than a disco ball." },
  { id: "diamondchicken", name: "Diamond Chicken", emo: "💎", rar: 10, plan: "bird", tail: "fan", face: "bird", tex: "diamond", extras: ["comb", "gem", "sparkles"], looks: [[0xffffff, 0xbff0ff, 0xffffff]], fav: "corn", voice: "bawk", blurb: "The sparkliest bawk in the whole world!" },
  { id: "crystaldragon", name: "Crystal Dragon", emo: "🔮", rar: 10, plan: "quad", ear: "horns", tail: "dragon", face: "nose", tex: "diamond", extras: ["batwings", "backspikes", "sparkles"], looks: [[0xffffff, 0xd8c2ff, 0xffffff]], fav: "cake", voice: "roar", blurb: "Made of shimmering crystal and love." },
  { id: "gembunny", name: "Gem Bunny", emo: "💠", rar: 10, plan: "quad", ear: "long", tail: "puff", face: "cat", tex: "diamond", extras: ["gem", "sparkles"], looks: [[0xffffff, 0xffc1e3, 0xffffff]], fav: "carrot", voice: "chime", blurb: "Every hop makes a tinkly sound." },
  { id: "diamonddolphin", name: "Diamond Dolphin", emo: "💎", rar: 10, plan: "whale", face: "cat", tex: "diamond", extras: ["dorsal", "sparkles"], looks: [[0xffffff, 0xbff0ff, 0xffffff]], fav: "fish", voice: "squeak", blurb: "Swims through the air like a glittery wave." },
  // ---- Heavenly
  { id: "lovekitty", name: "Love Angel Kitty", emo: "💖", rar: 11, plan: "quad", ear: "pointy", tail: "long", face: "cat", tex: "hearts", extras: ["halo", "heartwings", "glow"], looks: [[0xffe6f0, 0xff6fae, 0xffffff]], fav: "cake", voice: "meow", blurb: "Made of pure love — and loves YOU most of all!" },
];
export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
export const speciesOfRarity = (r) => SPECIES.filter((s) => s.rar === r);

export const FOODS = [
  { id: "kibble", name: "Yummy Kibble", emo: "🥣" },
  { id: "apple", name: "Apple", emo: "🍎" },
  { id: "carrot", name: "Carrot", emo: "🥕" },
  { id: "corn", name: "Corn", emo: "🌽" },
  { id: "fish", name: "Fishy Snack", emo: "🐟" },
  { id: "bone", name: "Chewy Bone", emo: "🦴" },
  { id: "berry", name: "Berries", emo: "🫐" },
  { id: "seeds", name: "Seeds", emo: "🌻" },
  { id: "bamboo", name: "Bamboo", emo: "🎋" },
  { id: "leaf", name: "Leaves", emo: "🌿" },
  { id: "cake", name: "Cupcake", emo: "🧁" },
];

export const HATS = [
  { id: "bow", name: "Pink Bow", emo: "🎀", price: 25 },
  { id: "flowers", name: "Flower Crown", emo: "🌸", price: 40 },
  { id: "party", name: "Party Hat", emo: "🥳", price: 40 },
  { id: "shades", name: "Cool Shades", emo: "🕶️", price: 60 },
  { id: "beanie", name: "Cozy Beanie", emo: "🧶", price: 70 },
  { id: "sunhat", name: "Sun Hat", emo: "👒", price: 90 },
  { id: "tophat", name: "Fancy Top Hat", emo: "🎩", price: 120 },
  { id: "chef", name: "Chef Hat", emo: "👨‍🍳", price: 120 },
  { id: "wizard", name: "Wizard Hat", emo: "🧙", price: 200 },
  { id: "crown", name: "Royal Crown", emo: "👑", price: 300 },
];

// tricks a pet learns as you bond (bond level → trick)
export const TRICKS = [
  { lvl: 2, id: "spin", name: "Spin", emo: "🌀" },
  { lvl: 4, id: "jump", name: "Big Jump", emo: "⬆️" },
  { lvl: 6, id: "dance", name: "Wiggle Dance", emo: "💃" },
  { lvl: 8, id: "roll", name: "Roll Over", emo: "🔄" },
  { lvl: 10, id: "flip", name: "Super Flip", emo: "🌟" },
];

export const ADOPT_PRICE = [30, 60, 120, 220, 400, 900, 1600, 2500, 3600, 5000, 7000, 9999];
export const PET_NAMES = ["Biscuit", "Mochi", "Pickles", "Waffles", "Nugget", "Bean", "Pudding", "Sprinkles", "Muffin", "Noodle", "Peanut", "Bubbles", "Cupcake", "Pancake", "Taco", "Marshmallow", "Doodle", "Jellybean", "Button", "Cookie", "Tater Tot", "Sir Fluff", "Princess Peep", "Butterscotch", "Pip", "Dumpling", "Snickerdoodle", "Lulu", "Gumdrop", "Cheddar", "Honey", "Pebbles", "Ziggy", "Wiggles", "Captain Cuddles", "Fuzzball", "Coco", "Maple", "Scoot", "Toast"];
