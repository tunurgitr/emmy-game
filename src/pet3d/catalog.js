// ==========================================================================
//  Emmy's Pet Pals — every pet, every rarity, every snack and every hat.
//
//  A species: { id, name, emo, rar (0-9), plan, ear, tail, face, extras[],
//  looks: [[main, accent, belly], ...], fav (food id), voice, blurb }
//  plan: quad (four paws) · bird (two feet + wings) · float (head + body, hovers) · whale
// ==========================================================================

export const RARITIES = [
  { id: "common", name: "Common", color: "#9aa7b4" },
  { id: "uncommon", name: "Uncommon", color: "#4dbb5a" },
  { id: "rare", name: "Rare", color: "#4aa8ff" },
  { id: "super", name: "Super Rare", color: "#9a6bff" },
  { id: "epic", name: "Epic", color: "#ff6fae" },
  { id: "legendary", name: "Legendary", color: "#ffb000", shine: "goldshine" },
  { id: "mythic", name: "Mythic", color: "#ff5a4f", shine: "royalshine" },
  { id: "cosmic", name: "Cosmic", color: "#3d3a9e", shine: "cosmicshine" },
  { id: "rainbow", name: "Rainbow", color: "#ff9a3c", shine: "infinityshine" },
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
  { id: "spacebunny", name: "Space Bunny", emo: "🚀", rar: 7, plan: "quad", ear: "long", tail: "puff", face: "cat", extras: ["helmet", "starspots"], looks: [[0xe8e4ff, 0x9a8cff, 0xffffff]], fav: "carrot", voice: "beep", blurb: "Hopped all the way here from the moon." },
  { id: "starwhale", name: "Star Whale", emo: "🌌", rar: 7, plan: "whale", face: "cat", extras: ["starspots", "glow"], tex: "galaxy", looks: [[0x3d3a9e, 0x6a5cff, 0xc9c2ff]], fav: "cake", voice: "hum", blurb: "Swims through the sky. Sings star songs." },
  { id: "moonmoth", name: "Moon Moth", emo: "🦋", rar: 7, plan: "float", ear: "antennae", tail: "none", face: "cat", extras: ["mothwings", "fluff"], looks: [[0xc8f0ff, 0x9fd8ff, 0xffffff], [0xfff0b8, 0xffd0e4, 0xffffff]], fav: "berry", voice: "chime", blurb: "Super fluffy and glows in the moonlight." },
  // ---- Rainbow
  { id: "rainbowllama", name: "Rainbow Llama", emo: "🌈", rar: 8, plan: "quad", ear: "llama", tail: "puff", face: "cat", neck: true, tex: "rainbow", looks: [[0xffffff, 0xffc1e3, 0xffffff]], fav: "cake", voice: "hum", blurb: "Every hum makes a little rainbow." },
  { id: "rainbowchicken", name: "Rainbow Chicken", emo: "🐔", rar: 8, plan: "bird", tail: "fan", face: "bird", extras: ["comb"], tex: "rainbow", looks: [[0xffffff, 0xff86b3, 0xffffff]], fav: "corn", voice: "bawk", blurb: "The most colorful bawk you ever heard!" },
  { id: "rainbowkitty", name: "Rainbow Kitty", emo: "🐱", rar: 8, plan: "quad", ear: "pointy", tail: "long", face: "cat", tex: "rainbow", looks: [[0xffffff, 0xc99cff, 0xffffff]], fav: "fish", voice: "meow", blurb: "Purrs in seven colors." },
  // ---- Heavenly
  { id: "angelchicken", name: "Angel Chicken", emo: "😇", rar: 9, plan: "bird", tail: "fan", face: "bird", extras: ["comb", "halo", "wings", "glow"], looks: [[0xffffff, 0xfff3c4, 0xffffff]], fav: "cake", voice: "chime", blurb: "A chicken from the clouds. Bawk-lelujah!" },
  { id: "cloudpuppy", name: "Cloud Puppy", emo: "☁️", rar: 9, plan: "quad", ear: "floppy", tail: "puff", face: "nose", extras: ["cloud", "halo", "glow"], looks: [[0xffffff, 0xe4f2ff, 0xffffff]], fav: "cake", voice: "woof", blurb: "Made of the softest cloud fluff ever." },
  { id: "sunbunny", name: "Sunshine Bunny", emo: "☀️", rar: 9, plan: "quad", ear: "long", tail: "puff", face: "cat", extras: ["sunrays", "halo", "glow"], looks: [[0xfff2a8, 0xffd23f, 0xfffbe0]], fav: "carrot", voice: "chime", blurb: "Brings sunshine to every day." },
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
  { id: "cake", name: "Cupcake", emo: "🧁" },
];

export const HATS = [
  { id: "bow", name: "Pink Bow", emo: "🎀", price: 25 },
  { id: "flowers", name: "Flower Crown", emo: "🌸", price: 40 },
  { id: "party", name: "Party Hat", emo: "🥳", price: 40 },
  { id: "shades", name: "Cool Shades", emo: "🕶️", price: 60 },
  { id: "beanie", name: "Cozy Beanie", emo: "🧶", price: 70 },
  { id: "tophat", name: "Fancy Top Hat", emo: "🎩", price: 120 },
  { id: "chef", name: "Chef Hat", emo: "👨‍🍳", price: 120 },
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

export const ADOPT_PRICE = [30, 60, 120, 220, 400, 900, 1600, 2800, 4500, 7000];
export const PET_NAMES = ["Biscuit", "Mochi", "Pickles", "Waffles", "Nugget", "Bean", "Pudding", "Sprinkles", "Muffin", "Noodle", "Peanut", "Bubbles", "Cupcake", "Pancake", "Taco", "Marshmallow", "Doodle", "Jellybean", "Button", "Cookie", "Tater Tot", "Sir Fluff", "Princess Peep", "Butterscotch", "Pip", "Dumpling", "Snickerdoodle", "Lulu", "Gumdrop", "Cheddar", "Honey", "Pebbles", "Ziggy", "Wiggles", "Captain Cuddles", "Fuzzball", "Coco", "Maple", "Scoot", "Toast"];
