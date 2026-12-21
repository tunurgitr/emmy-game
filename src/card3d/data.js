// ==========================================================================
//  Card Catastrophe — the cards. 6 ORIGINAL sets (28 cards each = 168),
//  12 rarities, honest per-card odds printed on every pack, and the roll.
//
//  Every set has the same shape: 7 Common · 5 Uncommon · 4 Rare · 3 Holo Rare
//  · 2 Epic · 1 Legendary · 1 Mythic · 1 Golden Secret · 1 Diamond · 1 Rainbow
//  Secret · 1 Galaxy Secret · 1 Crystal Crown. The big ones are HARD to get on
//  purpose (a Crystal Crown is about 1 card in 100,000!).
// ==========================================================================

export const RARITIES = [
  { id: "common", name: "Common", color: "#8f9aa6", frame: ["#d9dee4", "#9aa5b1"], icon: "●", sell: 1 },
  { id: "uncommon", name: "Uncommon", color: "#2fa865", frame: ["#9fe8bd", "#2a9a5c"], icon: "◆", sell: 2 },
  { id: "rare", name: "Rare", color: "#2f6fe8", frame: ["#9cc0ff", "#2a5fd0"], icon: "★", sell: 4 },
  { id: "holo", name: "Holo Rare", color: "#0fa9c2", frame: ["#a8f4ff", "#1597b5"], icon: "✦", sell: 8, holo: 0.42, cls: "holochip" },
  { id: "epic", name: "Epic", color: "#8a3cf0", frame: ["#dcc0ff", "#7a2fe0"], icon: "✪", sell: 15, holo: 0.46, cls: "holochip" },
  { id: "legendary", name: "Legendary", color: "#f07a12", frame: ["#ffd79a", "#e0650a"], icon: "♛", sell: 40, holo: 0.46, cls: "pinkshine" },
  { id: "mythic", name: "Mythic", color: "#e0287f", frame: ["#ffc2e2", "#c81c70"], icon: "❂", sell: 100, holo: 0.46, cls: "rainbow" },
  { id: "secret", name: "Golden Secret", color: "#d89a00", frame: ["#fff0a8", "#c88a00"], icon: "♔", sell: 250, holo: 0.5, gold: 1, cls: "goldshine" },
  { id: "diamond", name: "Diamond", color: "#4fb8e8", frame: ["#f2fbff", "#7fd0f0"], icon: "◈", sell: 500, holo: 0.55, cls: "diamondshine" },
  { id: "rainbowsecret", name: "Rainbow Secret", color: "#ff5d8f", frame: ["#ffe0ee", "#ff5d8f"], icon: "✺", sell: 900, holo: 0.6, cls: "rainbow" },
  { id: "galaxy", name: "Galaxy Secret", color: "#5a3ad8", frame: ["#b8a8ff", "#1c1050"], icon: "✵", sell: 1500, holo: 0.6, cls: "galaxyshine" },
  { id: "crown", name: "Crystal Crown", color: "#e04fd0", frame: ["#fff0fc", "#e88ae0"], icon: "♚", sell: 3000, holo: 0.65, gold: 0.35, cls: "crownshine" },
];
export const TOP = RARITIES.length - 1;
export const HOLO_FROM = 3; // Holo Rare and up shimmer

// per-card odds (percent) — three tiers; pricier packs are a little luckier
const ODDS = {
  basic: [58, 25, 10.5, 4.5, 1.4, 0.45, 0.1, 0.03, 0.012, 0.005, 0.002, 0.001],
  plus: [54, 26, 12, 5.5, 1.8, 0.55, 0.1, 0.03, 0.012, 0.005, 0.002, 0.001],
  deluxe: [50, 27, 13.5, 6.5, 2.2, 0.6, 0.12, 0.05, 0.016, 0.008, 0.004, 0.002],
};
export const PACK_SIZE = 5, PITY = 10; // a Holo Rare or better is promised at least every 10 packs

// --------------------------------------------------------------------------
//  The sets. Each card: "Name|emoji|little story". Order = rarity order
//  (7 C, 5 U, 4 R, 3 H, 2 E, 1 L, 1 M, 1 S), then the 4 newest top rarities
//  (added at the END so everybody's old cards keep their numbers).
// --------------------------------------------------------------------------
const SHAPE = [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11];
const SETS = [
  {
    id: "islee", name: "THE ISLEE", emoji: "🏝️", price: 15, odds: "plus", isNew: false, star: true,
    blurb: "A mysterious tropical island that only appears at sunset. Who lives there? Open a pack and find out!",
    colors: ["#0b7a8a", "#14b7b0", "#ffcf7a"], accent: "#ffb347", paper: "#fff8e8", bg: "islee", deco: ["🌴", "🌊", "🐚", "✨"],
    cards: [
      "Coconut Crab Pal|🦀|Shares every coconut it finds.", "Palm Sprout|🌴|Grows one leaf taller every sunset.", "Pebble Turtle|🐢|Slow, steady and very good at hugs.",
      "Singing Seashell|🐚|Hold it close to hear island songs.", "Tide Pool Fish|🐠|Waves hello with both fins.", "Wave Hopper|🌊|Rides every wave all the way in.",
      "Hibiscus Bloom|🌺|Smells like sunshine and pineapples.",
      "Parrot Lookout|🦜|Spots friendly ships from far away.", "Old Treasure Map|🗺️|X marks the snack spot!", "Lagoon Dolphin|🐬|Does flips just to make you smile.",
      "Pineapple Pal|🍍|Wears its crown with pride.", "Sunset Gecko|🦎|Changes color with the sky.",
      "Sleepy Volcano|🌋|Only puffs out warm, cozy clouds.", "Hidden Cove|🏝️|A secret beach for best friends.", "Glow Pufferfish|🐡|Lights up the reef at night.",
      "Whale Song|🐳|Sings the island to sleep.",
      "Rainbow Reef|🐠|Every fish is a different color.", "Golden Compass|🧭|Always points toward adventure.", "Sunrise Lagoon|🌅|The water sparkles like glitter.",
      "Stone Smiler|🗿|The island's oldest and smiliest friend.", "Octo Captain|🐙|Steers the island with eight arms.",
      "The Islee Guardian|🦚|Its feathers hold every color of the sea.",
      "Mist Whale of the Islee|🐋|Swims through the clouds above the island.",
      "THE GOLDEN ISLEE|🏝️|The whole island, glowing gold. Almost nobody has seen it!",
      "Diamond Tide|💎|A wave that froze into sparkling diamond.",
      "Rainbow Waterfall|🌈|Pours seven colors into the lagoon.",
      "Starry Islee Night|🌌|The island floats among the stars.",
      "CRYSTAL CROWN OF THE ISLEE|👑|Only the luckiest explorer ever finds it.",
    ],
  },
  {
    id: "cluck", name: "Cluck Club", emoji: "🐔", price: 10, odds: "basic",
    blurb: "Chickens, chickens and MORE chickens! The fluffiest set in the shop.",
    colors: ["#7cc35a", "#c6e88a", "#ffe9a8"], accent: "#ff8a3d", paper: "#fffaf0", bg: "farm", deco: ["🌾", "🌻", "🥚", "☁️"],
    cards: [
      "Pecky Chick|🐤|Pecks at sparkly things.", "Fluffy Hen|🐔|Extra fluffy on cold mornings.", "Egg Buddy|🥚|Something cute is inside!",
      "Peekaboo Hatchling|🐣|Just said its very first peep.", "Corn Cob Pal|🌽|The favorite snack of the whole club.", "Hay Bale Hopper|🌾|Jumps from bale to bale.",
      "Barn Mouse|🐭|The chickens' tiny best friend.",
      "Rooster Rise|🐓|Says good morning to the whole farm.", "Barn Cat|🐱|Naps right next to the hens.", "Sunny Side Egg|🍳|Breakfast is served!",
      "Duck Cousin|🦆|Visits the Cluck Club every Tuesday.", "Pumpkin Patch Chick|🎃|Hides in the pumpkins to play.",
      "Top Hat Hen|🎩|The fanciest hen on the farm.", "Banjo Rooster|🪕|Plays songs at the barn dance.", "Rainbow Egg|🥚|Nobody knows who laid it!",
      "Dancing Chick|🐥|Does the chicken dance perfectly.",
      "Golden Egg|🥚|Shines brighter than the sun.", "Cloud Chicken|☁️|Floats over the farm on sunny days.", "Rockstar Rooster|🎸|COCK-A-DOODLE-ROCK!",
      "Chicken Queen|👑|Rules the coop with kindness.", "Astro Chicken|🚀|The first chicken on the moon.",
      "Grand Hen Henrietta|🐔|The biggest, fluffiest hen in the world.",
      "Rainbow Wonder Chick|🐣|Hatched from a rainbow egg.",
      "THE GOLDEN ROOSTER|🐓|Its crow makes the sun come up golden.",
      "Diamond Egg|💎|The shiniest egg a hen ever laid.",
      "Rainbow Rooster|🐓|Every feather is a different color.",
      "Space Chicken|🐔|The first chicken to visit the moon. Bawk!",
      "CRYSTAL CROWN HEN|👑|The queen of all the chickens.",
    ],
  },
  {
    id: "sweets", name: "Sugar Rush", emoji: "🍭", price: 10, odds: "basic",
    blurb: "A super sweet set of candies, cakes and treats. Don't lick the cards!",
    colors: ["#ff8fc6", "#ffd1ec", "#b8f0ff"], accent: "#ff4fa0", paper: "#fff5fb", bg: "candy", deco: ["🍬", "✨", "🍭", "💗"],
    cards: [
      "Wrapped Candy|🍬|Crinkly wrapper, sweet surprise.", "Swirly Lollipop|🍭|Swirls forever if you look closely.", "Chunky Cookie|🍪|Extra chocolate chips!",
      "Cozy Cupcake|🧁|Has the fluffiest frosting hat.", "Sprinkle Donut|🍩|Rolls around looking for friends.", "Chocolate Square|🍫|Melts into a smile.",
      "Mochi Trio|🍡|Three best friends on one stick.",
      "Ice Cream Cone|🍦|Never, ever drips.", "Pancake Stack|🥞|Syrup waterfall included.", "Candy Apple|🍎|Shiny, crunchy and red.",
      "Pudding Pal|🍮|Wobbles when it giggles.", "Shave Ice|🍧|Every flavor of the rainbow.",
      "Birthday Cake|🎂|Make a wish!", "Strawberry Shortcake|🍰|Layers and layers of yum.", "Honey Pot|🍯|The bees say you can share.",
      "Sundae Supreme|🍨|Three scoops and a cherry.",
      "Rainbow Donut|🍩|Each sprinkle is a tiny rainbow.", "Chocolate Fountain|🍫|It never stops flowing.", "Cotton Candy Cloud|☁️|A cloud you can eat!",
      "Candy Castle|🏰|Walls made of gingerbread.", "Unicorn Sundae|🦄|Magic in every scoop.",
      "Queen of Sweets|👸|Shares every treat in the kingdom.",
      "Galaxy Gumball|🔮|A gumball with the stars inside.",
      "THE GOLDEN CUPCAKE|🧁|The sweetest treat in the universe.",
      "Diamond Rock Candy|💎|Too pretty to eat… almost!",
      "Rainbow Sprinkle Cake|🌈|Sprinkles in every color there is.",
      "Galaxy Gumball|🌌|Tastes like stardust and blueberries.",
      "CRYSTAL CANDY CROWN|👑|Made of sugar that sparkles forever.",
    ],
  },
  {
    id: "space", name: "Starlight Voyage", emoji: "🚀", price: 15, odds: "plus",
    blurb: "Blast off to the stars! Friendly aliens, comet kittens and planets galore.",
    colors: ["#1a1550", "#4a2f9a", "#2fd6ff"], accent: "#7c6bff", paper: "#f2f0ff", bg: "space", deco: ["⭐", "✨", "🌙", "💫"],
    cards: [
      "Little Moon|🌙|Glows a little brighter when you smile.", "Star Speck|⭐|Tiny, but it twinkles hard!", "Comet Kitten|☄️|Zooms around with a sparkly tail.",
      "Rocket Pup|🐶|Wears a teeny space helmet.", "Satellite Buddy|🛰️|Sends happy messages to Earth.", "Space Snail|🐌|Slowly explores the whole galaxy.",
      "Alien Buddy|👽|Says hello in 100 languages.",
      "Ringed Planet|🪐|Its rings are made of glitter.", "Astro Bunny|🐰|Hops extra high on the moon.", "UFO Friend|🛸|Gives free rides around the stars.",
      "Star Telescope|🔭|See ALL the way to the edge.", "Shooting Star|🌠|Quick, make a wish!",
      "Nebula Whale|🐋|Swims through clouds of stardust.", "Moon Bunny|🐇|Lives in a crater full of carrots.", "Sun Smile|🌞|Warms up the whole galaxy.",
      "Galaxy Swirl|🌌|A billion stars in one spin.",
      "Starship Explorer|🚀|Off to find new friends!", "Crystal Comet|☄️|Made of pure, sparkly ice.", "Aurora Drifter|🌌|Paints the sky green and pink.",
      "Cosmic Owl|🦉|Knows the name of every star.", "Star Dragon|🐉|Breathes out little sparkles.",
      "Captain Nova|👩‍🚀|The kindest captain in space.",
      "The Big Dipper Bear|🐻|Made of seven shining stars.",
      "THE GOLDEN SUN CROWN|🌞|A crown as bright as a star.",
      "Diamond Comet|☄️|Leaves a trail of glitter across the sky.",
      "Rainbow Nebula|🌈|A cloud of colors where stars are born.",
      "The Whole Galaxy|🌌|Billions of stars, all on one card!",
      "CRYSTAL STAR CROWN|👑|Worn by the brightest star of all.",
    ],
  },
  {
    id: "dream", name: "Dreamweave", emoji: "🦄", price: 20, odds: "deluxe",
    blurb: "Magical creatures from the land of dreams. The luckiest pack in the shop!",
    colors: ["#6a3fb8", "#d38bff", "#8fe3ff"], accent: "#c86bff", paper: "#faf4ff", bg: "dream", deco: ["✨", "🌸", "💫", "☁️"],
    cards: [
      "Sleepy Cloud|☁️|Puffy and perfect for naps.", "Fairy Dust|✨|One pinch makes you giggle.", "Dream Butterfly|🦋|Its wings change in every dream.",
      "Mushroom House|🍄|Tiny door, cozy inside.", "Blossom Sprite|🌸|Makes flowers bloom when it dances.", "Pixie Bell|🔔|Rings whenever someone is kind.",
      "Wiggle Caterpillar|🐛|Dreaming of becoming a butterfly.",
      "Unicorn Foal|🦄|Its horn is still tiny and shiny.", "Crystal Ball|🔮|Shows only happy things.", "Moonflower|🌼|Blooms only at night.",
      "Fox Spirit|🦊|Leaves glowing pawprints.", "Fairy Friend|🧚|Always ready to help.",
      "Magic Lantern|🏮|Lights the path to dreamland.", "Rainbow Bridge|🌈|Walk across it to any dream.", "Wish Star|💫|Holds one wish just for you.",
      "Dream Kitty|🐱|Purrs in the shape of music notes.",
      "Crystal Dragon|🐉|Made of glimmering crystals.", "Mermaid Song|🧜‍♀️|Her song sounds like bubbles.", "Fairy Queen|🧚‍♀️|Her wings glitter like stars.",
      "Dawn Dove|🕊️|Brings the morning light.", "Giggle Genie|🧞|Grants three giggles a day.",
      "The Wizard of Wishes|🧙|Knows every spell for happiness.",
      "Moon Unicorn|🦄|Gallops across the night sky.",
      "THE GOLDEN DREAM CROWN|👑|Whoever holds it has the best dreams ever.",
      "Diamond Pegasus|💎|Its wings sparkle like morning frost.",
      "Rainbow Unicorn|🦄|Gallops over rainbows every night.",
      "Galaxy Dreamer|🌌|Dreams so big they fill the sky.",
      "CRYSTAL DREAM CROWN|👑|Makes every wish feel possible.",
    ],
  },
  {
    id: "jingle", name: "Jolly Jingle", emoji: "🎄", price: 15, odds: "plus", isNew: true,
    blurb: "NEW for Christmas! A cozy, snowy set full of holiday cheer.",
    colors: ["#b3162f", "#1f7a45", "#eaf6ff"], accent: "#e8b923", paper: "#fffdf6", bg: "snow", deco: ["❄️", "✨", "⭐", "❄️"],
    cards: [
      "Little Snowflake|❄️|No two are the same!", "Mitten Pal|🧤|Keeps paws extra toasty.", "Jingle Bell|🔔|Jingles all the way.",
      "Gingerbread Friend|🍪|Has gumdrop buttons.", "Snowball Bunny|🐰|Hops through the snowdrifts.", "Holly Sprig|🌿|Brings cheer to every door.",
      "Cocoa Mug|☕|With extra marshmallows.",
      "Snow Buddy|⛄|Has a carrot nose and a big smile.", "Penguin Pal|🐧|Slides down every hill.", "Stocking Sock|🧦|Filled with little surprises.",
      "Present Box|🎁|Shake it gently… what's inside?", "Reindeer Calf|🦌|Practicing its very first flight.",
      "Christmas Tree|🎄|Twinkles with a hundred lights.", "Sleigh Ride|🛷|Dashing through the snow!", "Snowy Bear|🐻|Loves cuddles by the fire.",
      "North Star|🌟|Guides everyone home.",
      "Elf Workshop|🧝|Where all the toys are made.", "Snow Globe|🔮|Shake it to make it snow.", "Twinkle Nose Reindeer|🦌|Its nose glows in the fog.",
      "Santa's Sleigh|🛷|Packed with presents for everyone.", "Mrs. Claus' Cookies|🍪|Warm from the North Pole oven.",
      "Jolly Santa|🎅|HO HO HO! Merry Christmas!",
      "Holly Jolly Chicken|🐔|The most festive chicken in the world.",
      "THE GOLDEN STAR TOPPER|⭐|Sits on top of the biggest tree of all.",
      "Diamond Snowflake|❄️|No two are the same… and this one is perfect.",
      "Rainbow Lights|🌈|The merriest lights in the whole town.",
      "Northern Lights Sleigh|🌌|Flies through the glowing night sky.",
      "CRYSTAL CHRISTMAS CROWN|👑|Makes everyone feel cozy and loved.",
    ],
  },
];

// --------------------------------------------------------------------------
//  Build the catalog
// --------------------------------------------------------------------------
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const PACKS = SETS.map((s) => ({ ...s, oddsPct: ODDS[s.odds] }));
export const CATALOG = [];
for (const P of PACKS) {
  P.cardIds = [];
  P.cards.forEach((line, i) => {
    const [name, e, flavor] = line.split("|"), r = SHAPE[i], h = hash(P.id + name);
    const stat = (k) => Math.max(1, Math.min(10, 2 + Math.round(r * 1.05) + ((h >>> (k * 4)) % 4) - 1));
    const c = { id: `${P.id}_${i + 1}`, set: P.id, no: i + 1, name, e, flavor, r, stats: [stat(0), stat(1), stat(2)] };
    CATALOG.push(c); P.cardIds.push(c.id);
  });
  delete P.cards;
}
export const cardById = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
export const packById = Object.fromEntries(PACKS.map((p) => [p.id, p]));
export const SET_SIZE = SHAPE.length;
export const STAT_NAMES = [["💗", "Cuteness"], ["✨", "Sparkle"], ["🤗", "Snuggle"]];

// --------------------------------------------------------------------------
//  Rolling a pack: every card is rolled on its own with the printed odds.
//  Pity: if your Lucky Star meter is full, one card is guaranteed Holo Rare+
//  (still rolled with the same relative odds, so the top ones stay rare).
// --------------------------------------------------------------------------
function rollRarity(odds, min = 0, rnd = Math.random) {
  let tot = 0; for (let i = min; i < odds.length; i++) tot += odds[i];
  let x = rnd() * tot; for (let i = min; i < odds.length; i++) { x -= odds[i]; if (x <= 0) return i; }
  return odds.length - 1;
}
export function rollPack(packId, { pity = false, rnd = Math.random } = {}) {
  const P = packById[packId], pool = (r) => P.cardIds.filter((id) => cardById[id].r === r);
  const rs = Array.from({ length: PACK_SIZE }, () => rollRarity(P.oddsPct, 0, rnd));
  if (pity && Math.max(...rs) < HOLO_FROM) rs[PACK_SIZE - 1] = rollRarity(P.oddsPct, HOLO_FROM, rnd);
  rs.sort((a, b) => a - b); // save the best for last!
  return rs.map((r) => { const ids = pool(r); return ids[Math.floor(rnd() * ids.length)]; });
}
export const fmtPct = (p) => (p >= 1 ? `${+p.toFixed(1)}%` : p >= 0.01 ? `${+p.toFixed(2)}%` : `${+p.toFixed(3)}%`);
// chance of at least one card of this rarity (or better) in a pack — nice for the odds sheet
export const packChance = (P, r) => { let q = 0; for (let i = r; i < RARITIES.length; i++) q += P.oddsPct[i] / 100; return 1 - Math.pow(1 - q, PACK_SIZE); };
