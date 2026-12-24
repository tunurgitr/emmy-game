# 🎉 Emmy's Games

Nine cheerful, [neal.fun](https://neal.fun)-style browser games for kids (built for a 10-year-old named Emmy), picked from one landing page:

- **🦊 Emmy's Fidget Trading** — trade fidget toys with a friendly buddy, haggle for coins, collect all the rarities, open mystery boxes, and play with each toy in its own satisfying way.
- **🕹️ Emmy's Arcade** — a *Sneaky Sasquatch*-style arcade simulator: load an arcade card with (unlimited!) money, win tickets in 26 mini-games, and trade them for prizes you can actually play with.
- **🥟 Emmy's Dumpling Town** — walk around a 3D market square, buy mystery bamboo steamers, lift the lid to see which of **221 squishy dumplings** you got, squish them (slow rise!), pull them apart to see the filling… and buy a chicken.
- **🛍️ Emmy's Blind Bag Town** — walk to silly stores, buy blind bags, tear them open and collect **269 toys** across nine series and nine rarities (with a secret chicken in every series) — and every series plays its own way. Hatch dino eggs, stretch slime, feed fish, give Glow-Up Faces a makeover, stock shelves for coins, keep chickens in your own yard, and hear every shopkeeper say hi to you by name.
- **🍕 Emmy's Pizza Plus** — a tiny cartoon pizza plaza (cel-shaded, chunky outlines, everything has a face) where mystery pizza boxes hold **100 silly clicker games** across twenty rarities — from Pepperoni Popper to Pizza Cat Supreme.
- **🃏 Emmy's Card Catastrophe** — walk around a cozy, realistic 3D card shop and rip open foil packs: 168 original cards in 6 sets (including **THE ISLEE**) across 12 rarities, with shimmering holo cards, a binder, and chickens.
- **🏓 Emmy's Ponging 'Round** — classic pong with a friendly bot (16 levels), coins & a shop full of styles to buy, or a friend on the same screen, and everything is customizable.
- **🐾 Emmy's Pet Pals** — a cozy backyard where you cuddle, feed, bathe, walk and nap the cutest pets, fill up their bond hearts, and visit the **💞 Love Nest** where a light from the sky brings a baby pet. **100 pets across 12 rarities** (lots of chickens — plus an elephant and a cassowary). Walk around as your own little person in a cozy animal onesie — from your yard down the path to **Pet Town**, where you can go inside five stores — and your pets run over to love you.
- **🕹️ Emmy's Clawmania** — a neon arcade packed with **8 super-realistic 3D claw machines**. Line up the claw (peek from the side!), hit DROP, and twist open mystery capsules: **42 capsule prizes + 25 Prize Counter prizes across 7 rarities**, a Lucky Meter that ends in a SUPER GRIP, a NEW Christmas machine, and chickens that lay coin eggs.

**▶ Play it live: https://tunurgitr.github.io/emmy-game/**

No downloads, no accounts, no ads — it runs entirely in the browser and saves your progress locally.

---

## ✨ Features

### Trading — take turns, back and forth
- **You and your buddy take turns starting the trade.** One round they lay toys down with a *hidden fair price* and you build your side to match; the next round it's **your turn** — you offer some toys first and they trade you something back. A banner always shows whose turn it is.
- **Live feedback.** On their turn, watch their **mood** (😠 → 🤔 → 😊); on your turn, they counter with real toys and the **deal meter** tells you if it's a good deal.
- **Accept / Decline / Ask for more.** "Ask for more" is push-your-luck — they might sweeten the deal, politely decline, or playfully take one back.
- **Two honest gauges:** the buddy's mood ("will they say yes?") and a separate **deal meter** ("is this good for *you*?"). The deal meter is **hideable** if you'd rather judge for yourself.

### Collection & rarities
- **67 fidget toys** across **9 rarity tiers**: Common · Uncommon · Rare · Epic · Legendary · **Mythic** · **Cosmic** · **Prismatic** · **Divine**.
- Every toy has its **own 3D model and its own way to play** — a rainbow slinky really is a rainbow coil you stretch, a spinner spins, a squishmallow squishes, a tangle twists, gears mesh, a Newton's cradle clicks.
- The **3D model is previewed right on every card** (backpack, trade mat, shop, and box reveals).
- **📖 Rarity Guide** legend showing every tier's color, value range, and toys — undiscovered toys appear as ❔ silhouettes, with a "Collected X/67" tracker.

### Mystery boxes 📦
- Four boxes with **printed odds**: Sparkle (35🪙), Rainbow (90🪙), Galaxy (250🪙), and the **Divine Box** (600🪙) — 100% Rare-or-better with the best shot at Prismatic and Divine toys.
- Start each new game with a **free welcome box**, plus a **free Rainbow box every 5 trades**.
- A visible **🍀 Lucky Meter** pity system (guaranteed Rare+ every 7 boxes), an epic+ safety net, and a guaranteed-good first box.
- Full **drop → shake → glow → burst → reveal** animation with a **NEW!** badge for first-time pulls.

### The Fidget Zone 🎮 — real 3D, one play style per toy
Tap any toy to *play* with it — **every toy** opens as a **real, lit 3D object** you can spin around with your finger, with silicone, glossy plastic, chrome, glass, goo, plush, metal, and holographic finishes plus soft contact shadows. Every toy's model is built to look like the real thing (from ~20 procedural archetypes) and each maps to the interaction that actually fits it. The 3D engine ([Three.js](https://threejs.org), procedural geometry only — no model files) is **lazy-loaded**, and it falls back to a 2D version automatically if a device can't do WebGL.

Interactions include:

| | | |
|---|---|---|
| **Pop-it grid** (drag to pop a streak) | **Flick to spin** (spinners, rings, gears, yo-yos) | **Squish** (hold — always springs back, never pops) |
| **Stretch & snap** (noodles, bracelets) | **Coil stretch** (slinky boing) | **Twist** (tangles & chains) |
| **Tap-to-flip cube** (mash for a combo) | **Piano** (tap zones for notes) | **Petting** (stroke to purr — cute critters) |
| **3D shower** (tap for falling sparkles, stars & feathers) | **Snow globe / sand timer** (shake to swirl, flip to pour) | **Treasure chest** (lift the lid for a coin fountain) |
| **Magnet stack** (stack 9 balls till they topple) | **Kaleidoscope twist** | **Marble maze tilt** & **click-clack pen** |

Squishy and plushie toys get **cute kawaii faces** (like the beloved Mochi Squish) — mochi, unicorn, rainbow dragon, mermaid, axolotl, jellyfish, and more.

### Selling — a friendly chat 💬
Selling is a mini-conversation, not a vending machine. Your buddy makes a personal offer (~85% of value, a little random, extra excited for rare toys); you can **Deal**, ask **"Can you do better?"** (haggle up toward ~97%, with a rare generous jackpot), or **Keep it**.

### Make it yours
- **Pick your character** (kid or animal) on first run, changeable anytime.
- **Rename & re-skin your trading buddy** (16 characters + a custom name).
- **Sound effects** for everything (generated with the Web Audio API — no audio files), with a **mute toggle**.
- **Celebrations & confetti** for great trades and rare pulls.

### Built for touch
Tuned for iPad/touchscreens — big tap targets, no double-tap zoom lag, pointer-based drag/hold interactions, a tablet layout breakpoint, and respect for reduced-motion.

---

## 🕹️ Emmy's Arcade

A **walkable 3D arcade** (Three.js, all procedural geometry) modelled on a big timber-truss family arcade hall: wood plank walls, a pitched wooden ceiling with king-post trusses and warm pendant lights, patterned carpet, log columns, daylight windows, a **climbable rock wall**, an **open Snack Shack** with a chef, balloons under the roof, and glowing arcade cabinets everywhere. Everyone in the arcade has a modelled human face (eyes that blink, brows, nose, smile, hair styles) — no emoji faces.

### Two ways to play
- **🏖️ Sandbox mode** — unlimited money. Load your card as much as you like.
- **💼 Regular mode** — start with $5 and **earn money by working**: a 60-second **Snack Shack shift** (take orders, tap the right snacks in order, ring the bell — speed earns tips) or a **Prize Booth shift** (hand kids the plushie on their ticket receipt). Do a good job and you get paid; wrong orders earn nothing. Money buys card credits and snacks.
- Progress saves separately per mode; switch anytime from the top bar.

### Staying comfy — hunger, thirst & bathroom
Three little bars under your tickets slowly drain while you play. When one empties you can't start a game until you fix it: **grab a bite** at the Snack Shack (which hands you a wrapper — drop it in a **🗑️ trash can** for +5 tickets), **drink** at the **🚰 water fountain**, or visit the **🚻 restrooms** by the entrance (a short, friendly hand-washing animation refills the bar). Everything stays kid-appropriate.

### Make it yours
**👕 My look** lets you customize your character live: skin tone, hair color and style (long, short, ponytail, curly, bun), eye color, expression, shirt, pants, shoes and a hat. Faces are soft and friendly — simple eyes, gentle smiles, blinking.

### Controller support
Plug in any standard gamepad: left stick walks, right stick looks, **A** interacts / starts / taps (an on-screen cursor appears inside games so every tap game works), **B** goes back. Turbo Racer steers with the left stick, VR Blaster looks with the right stick, and Dance Floor uses the D-pad or face buttons.

### Walking around
- Third-person camera. On iPad: an always-visible **virtual joystick** (bottom-left) plus drag-to-look on the right, or just **tap the floor / a machine** and Emmy walks there. Desktop: WASD/arrows + mouse drag, `E`/Enter to interact.
- Walk up to anything glowing and a "▶ Play" prompt appears; the camera **flies in** and the game plays in **first-person**.
- **📱 Emmy's iPad:** turn around from the start — on a little table by the door sits an iPad. Tap it to play **Emmy's Fidget Trading** right inside the arcade (free, same save as the real game). The arcade pauses while you play.
- **💳 Card kiosk** (entrance) turns money into credits. **🍕 Snack Shack** sells snacks for money — every snack gives a boost (double tickets, a free game, +50% tickets, or instant tickets). **🏪 Prize Counter** trades tickets for prizes and is where you sign up for a Prize Booth shift.

### Games — 26 machines, each a real 3D scene (payouts are generous: every win ×1.5)
| | |
|---|---|
| **🏎️ Turbo Racer** — sit-down bike, first-person highway | **🦾 Claw Machine** — a real claw crane full of *shaped* plushies (bear, panda, frog, dino, octopus, whale, star, gift, unicorn, duck); what you grab goes on your shelf |
| **🥽 VR Bug Beamer** — drag to look, beam space bugs back home | **🎡 Ticket Wheel** — a real spinning prize wheel, 2–200 tickets |
| **🔫 Laser Tag** — neon arena, robots behind barriers | **🏒 Air Hockey** — drag your paddle, first to 5 |
| **🎣 Gone Fishin'** — dock, animated water, 3D reel gauge | **🎳 Skee-Ball** — roll up the lane into tilted rings |
| **🐹 Boop-a-Mole** · **🏀 Hoop Shot** | **🪙 Coin Pusher** — drop coins, the bar shoves the pile off the edge |
| **🎈 Balloon Darts** — swipe to throw darts at drifting balloons | **🎳 Bowling** — swipe to roll, curve with a sideways swipe, strikes pay big |
| **🕺 Dance Floor** — rhythm game on a lit dance floor (tap pads or arrow keys) | **🧗 Rock Wall** — FREE: tap the glowing holds to climb to the bell |
| **🦆 Duck Pond Toss** — toss soft beanbags to splash the ducks, targets and gold stars gliding by | **🔨 Strongman Hammer** — time the power meter, ring the bell |
| **🍾 Ring Toss** — toss rings onto bottle necks (gold bottle = 10) | **🧠 Memory Match** — flip 3D tiles, find all 8 pairs |
| **⚽ Penalty Kick** — swipe past a diving goalie in front of a cheering crowd | **🧱 Stacker Tower** — NEW: stop the sliding row on the stack; reach the ⭐ MINOR line or the 🏆 MAJOR prize at the top (3 tries) |
| **🔴 Peg Drop** — NEW: aim a chip along the top, let go, watch it plink down the pegs into slots (middle = 20) | **⛳ Mini Golf** — NEW: pull back like a slingshot to putt; 3 holes including a spinning windmill |
| **🌟 Star Catcher** — NEW: slide a basket to catch falling stars, rainbow stars and comets; combos add bonus points | **🚀 Rocket Pump** — NEW: tap fast to pump air, then blast a bottle rocket past the clouds (height = tickets) |
| **🐔 Chicken Feed Frenzy** — NEW: toss corn and the hens come running for a snack; fed hens lay eggs (golden ones are worth extra!) | |

### Prize Counter — every prize is interactive (and affordable)
| Prize | What you can do with it |
|---|---|
| 🍬 Candy Bag (15🎟️) | Unwrap and munch 10 candies |
| 🏐 Bouncy Ball (30) · 🪄 Glow Wand (60) | Bounce physics · draw glowing rainbow light trails |
| 🪀 Yo-Yo · 🫧 Slime · 🧸 Teddy · 🦄 Unicorn · 🦎 GIANT Axolotl · 🏆 Trophy (40–1200) | **Real 3D toys** — hold to squish, flick to spin, polish |
| 🦾 Claw plushies | The actual shaped plush you grabbed — hold to squish, drag to spin |
| 🃏 **Critter Clash Pack** (80) | 10 original monster battle cards with procedural illustrated art, HP, attacks, weakness, rarity marks and a reverse-holo |
| ✨ **Inkbound Pack** (100) | 12 original character cards in six inks (Amber, Amethyst, Emerald, Ruby, Sapphire, Steel): hex ink cost, inkable ring, strength/willpower shields, lore diamonds, six rarity gems (circle → hexagon), one guaranteed foil; collect them in a binder |
| 📱 iPad (600) | A tablet with exactly **one** app installed: Emmy's Fidget Trading, playable inside it |

All characters, creatures and card sets are original — nothing licensed.

---

## 🥟 Emmy's Dumpling Town

Inspired by the viral **squishy dumpling** blind-box toys: each one comes in a little bamboo steamer, you lift the lid to see which one you got, then squeeze it and watch it slowly rise back.

- **Walk around a big 3D town.** It has cobbled streets, a central plaza with red paper lanterns and a fountain with a giant breathing soup dumpling, a duck pond, cherry-blossom trees, lamp posts, and ten townsfolk strolling about.
- **Go inside every shop.** Walk through a door and you're in a real 3D room with a shopkeeper behind the counter, shelves of dumplings and steamers, a steaming kitchen, lanterns, a barn full of chickens, a boutique with mannequins and a mirror, and more.
- **🏠 My House:** your own home, where every dumpling you've collected sits on 3D shelves round the walls (❔ marks the ones still to find), plus a desk with your Dumpling Book. Your character is customizable (**👕 My look**, same options as the arcade). It uses the same joystick, drag-to-look, tap-to-walk, keyboard and controller support as the arcade.
- **Shops:**

  | Shop | What it does |
  |---|---|
  | 🥟 Steamy Dumpling House | Bamboo Steamer (20🪙); your first one is free. Also the delivery job board |
  | 🍡 Sweet Mochi Café | Sweet Steamer (40🪙), better odds. Treats: 🧋 Bubble Tea (super speed for 60s), 🥠 Fortune Cookie (next steamer Rare+), 🍡 Mochi Skewer |
  | 🏮 Lucky Lantern | Lucky Lantern Steamer (90🪙), always Rare or better; 💎 Diamond Steamer (250🪙), always Epic or better |
  | 🐔 Farmer Fran's Barn | Buy a chicken (30🪙) or the Chicken Hat, sell your eggs, collect eggs from the nests |
  | 👕 Dress-Up Boutique | Buy hats (Dumpling, Panda, Unicorn, Headphones…) and change your look at the mirror |
  | 🔄 Swap Shop | Trade duplicate dumplings for coins, or buy ones you haven't found yet |
  | 🏠 My House | Your collection on 3D shelves |
  | 🧺 Dumpling Catch booth | The catch mini-game |

  Odds are printed in each shop, and a 🍀 lucky meter guarantees a Rare or better every 8th steamer.
- **221 dumplings across 9 rarities (Common → Uncommon → Rare → Super Rare → Epic → Mythic → Secret → Golden → 💎 Diamond), all real 3D and procedural (no model files):**
  - **12 shapes:**
    - Swirly Soup Bao (xiaolongbao)
    - Puffy Bao Bun (split top)
    - Topknot Momo
    - Bouncy Tangyuan
    - Snowy Mochi
    - Flower Shumai
    - Frilly Wonton
    - Crescent Gyoza
    - Crispy Potsticker (browned bottom)
    - Crystal Har Gow (see-through skin)
    - Peach Bun (with leaves and a pink blush)
    - Gold Ingot Dumpling (curled-up ends)
  - **× 17 flavours:**
    - Classic
    - Strawberry Sparkle
    - Lemon Sunshine
    - Blueberry Bubble
    - Choco Chip
    - Cotton Candy Cloud
    - Ocean Wave
    - Rainbow Swirl
    - Grape Galaxy
    - Mango Tango
    - Mint Chip
    - Bubble Tea (boba inside!)
    - Watermelon Splash
    - Frosty Snowflake
    - Sunset Dream (Epic)
    - Neon Glow (Epic)
    - Opal Shimmer (Mythic)
  - **Plus 17 specials:**
    - Golden Lucky Bao
    - Starlight Dumpling (holographic)
    - Glow-Night Wonton
    - Mood Mochi (changes colour when you squeeze it)
    - Seashell Shades Bao (sunglasses!)
    - Rainbow Unicorn Dumpling
    - Chicky Bao
    - Panda Bao, Bunny Mochi, Kitty Bao (with a fish inside), Froggy Momo, Piggy Bao
    - Pearl Princess Mochi and Cosmic Dragon Bao (Mythic)
    - Royal Gold Ingot (Golden)
    - Diamond Dumpling and Rainbow Wish Peach (💎 Diamond, the rarest)
  - Surfaces include soft dough with sheen and pores, flour dusting, glossy steamed skin, translucent jelly and crystal, glitter, galaxy, glow, gold and holographic finishes. Most have a kawaii face.
- **Lift the lid:** tap the steamer, steam puffs out, and the dumpling hops onto the table with a rarity glow and a **NEW!** badge.
- **Squish it:** press and hold to squish. The dough flattens, bulges and dents where you press, then **slowly rises back** with a little jiggle. Drag to spin it.
- **Pull it apart:** it splits in half to show a real cross-section of the filling. Fillings include soup filling, glitter gel, blue beads, melty chocolate, cotton candy, an ocean gel with a tiny fish, rainbow layers, space gel with stars, and a lucky coin. Mochi stretches as it pulls apart, and Chicky Bao has a baby chick inside.
- **🛵 Dumpling Delivery (job):** take a 90-second shift from the Delivery Board in the Dumpling House kitchen. Carry a steamer to the townsperson with the 🥟 bubble, following the arrow over your head. Every delivery pays 🪙6, plus a tip of up to 🪙8 for speed.
- **🧺 Dumpling Catch (booth game):** slide a steamer to catch falling dumplings for 45 seconds. Golden dumplings are worth 5 and falling chickens 3, catching 5 in a row builds a combo, and 🌶️ hot peppers break it. Points turn into coins.
- **🥚 Eggs:** your chickens lay eggs as they follow you around, and the nests in Farmer Fran's Barn refill every minute. Eggs go in your basket (🧺 in the top bar), and Fran buys them at the barn counter: 🪙5 each, 🪙30 for a golden one.
- **Other ways to earn coins:** grab spinning coins around town, squish and peek inside new dumplings, and swap extras.
- **🎵 Music:** a gentle generated background tune with an on/off toggle.
- **🐔 Chickens:** own up to 50 in 10 colours, each with its own name. Tap a chicken (at Farmer Fran's or at your yard gate) to choose exactly which ones follow you in your conga line. The rest live in 🐔 **My Chicken Yard** beside your house, laying eggs you collect at the gate. Followers lay eggs you can pick up, and Farmer Fran buys them all (sometimes a golden one), and say BAWK when you tap them. There's also a Chicken Hat.

---

## 🛍️ Emmy's Blind Bag Town

- **Your name, everywhere.** On first visit you type your name (or roll a silly one). Shopkeepers greet you by name in speech bubbles *and out loud*, townsfolk wave and say hi, and your house sign reads "ALICE'S HOUSE". Change it any time from the ✏️ pill or the name board at home.
- **Voices that sound like people.** The game ranks every voice the browser has (Microsoft Edge's "Natural" voices, Chrome's Google voices and Apple's "Premium" voices first), gives each shopkeeper their own, and keeps pitch close to normal. The 🗣️ menu turns talking on/off and lets you try and pick the higher and deeper voices yourself.
- **Silly stores (no real brands!):**

  | Store | What's there |
  |---|---|
  | 🛒 Bulk-O-Rama Club | Ocean Buddies, Mega Mystery 5-Pack, Jumbo Gold Bag (Epic+), hot dog combo (super speed), Sample Sally's very tiny free samples, a giant inflatable chicken on the roof, a parking lot full of stray carts |
  | 🥕 Win-Win Grocery | The cheapest bags in town (incl. Slime Pots), bulk bins (scoop a mystery bag for 🪙 8), a mountain of potatoes. Your first bag is free here |
  | 🏬 Ted's Everything Mart | Snacks, Pocket Pets, Spirit Hunters, Glow-Up Faces, Slime Pots, a hat aisle, the trade-in desk for doubles, the 📦 Stock the Shelves job… and one canoe |
  | 🐔 Cluck & Co. Feed | Cluck Club and Dino Egg bags, chickens (up to 30), the Chicken Hat, and Hank buys your eggs |
  | 💖 Glow-Up Salon | Glow-Up Face bags (and a Deluxe one), the Glow-Up Station |
  | 🏠 Your house | Every toy you own on 3D shelves, your Collection Book, a mirror and your name board |
  | 🐔 Your chicken yard | Next to your house: a coop and nests. Chickens that stay home lay eggs; tap a chicken to bring it along or send it home |

- **Nine series × 12 characters, plus special editions** (Glitter, Glow-in-the-Dark, Chrome, Galaxy, Crystal, Golden, Ultra Rainbow) and a secret chicken in every series. Each series plays its own way:

  | Series | How you play with it |
  |---|---|
  | 🍩 Squishy Snacks | Slow-rise squish — press hard, watch it slooowly rise back |
  | 🎤 Pop Star Spirit Hunters (an original pop-idol trio) | A little concert: four note buttons, a light show, the crowd cheers every 8 notes |
  | 🐔 Cluck Club (pirate, disco, astronaut, ninja, nugget costume…) | Tap to lay eggs (golden ones are worth a coin), feed corn for extra eggs; the Rubber Chicken just SQUAWKS |
  | 🥔 Silly Spuds | Keepy-uppy — tap the spud to keep it in the air |
  | 🐾 Pocket Pets | Drag across to pet (happiness hearts) and give treats |
  | 💖 Glow-Up Faces | Scrub, brush and decorate at the Glow-Up station |
  | 🦖 Dino Eggs | The bag holds an egg — tap until it cracks and the dino hatches, then ROAR |
  | 🫧 Slime Pots | Grab and stretch the slime, poke it, squish it, add mix-ins |
  | 🐠 Ocean Buddies | They swim around a water bubble — tap to make them zoom or flip, feed them flakes |
- **9 rarities:** Common, Uncommon, Rare, Epic, Legendary, Mythic, Secret, Golden, Ultra Rainbow. Odds are printed in every shop, plus a lucky meter (Rare+ guaranteed every 8th bag).
- **Tear it open:** swipe across the top of the foil bag (or tap it a few times), the top flies off and the toy pops out.
- **💖 Glow-Up Faces:** they come out muddy from playing outside. Scrub the mud, paint, crumbs and leaves with the 🧽 sponge, comb the messy fluff with the 🪮 brush, then add blush, stickers and a bow, crown or flower crown. The look is saved and shows on your shelf.
- **Earning coins:** grab spinning coins, push stray carts to the 🛒 Cart Corral (🪙 3 each; carts come back in seconds, push up to 24 in a train, bonus for 5+/10+/20+), play **🛒 Bag Catch** at the booth by the gate (push a cart to catch falling bags, shiny toys and chickens, dodge stinky socks — 60+ wins a free bag, 120+ a Jumbo Gold Bag), work the **📦 Stock the Shelves** job at Ted's (drag blind bags off the conveyor into the matching bins, shoo away chickens riding the belt — 45 seconds, a coin per bag), sell eggs from your chicken yard to Farmer Hank, trade doubles at Ted's, free samples, and chickens who sometimes find a coin.
- **Less walking:** the **🚀 Go to…** button jumps you straight into any shop or to the booth, corral, yard or square, and you walk faster.
- **Funny bits:** the road chicken who crosses the road forever, Ted's 🪙 9,999 canoe, "MEMBERS ONLY* (*everyone is a member)".

---

## 🍕 Emmy's Pizza Plus

A tiny, cute 3D pizza plaza with a different look from the other towns: **cel shading with chunky outlines**, a checkered picnic-blanket floor, rounded toy-like shops and blinking faces on everything, all around a **Cheese Fountain**. Shops sit close together and the **🛵 Zoom to…** button pops you to any of them.

- **📦 Box-O-Rama** (Papa Pepperoni): Snack Bag 🪙12, Mystery Pizza Box 🪙30 (first one free), Party Box 🪙75 (Rare+), Golden Oven Crate 🪙180 (Epic+), Starlight Capsule 🪙400 (Mythic+). Odds printed; every 8th box without a Rare is Rare or better, and the 🌈 Rainbow meter makes the 15th box without a Cheesy Secret into one. Tap the box 3 times to open it.
- **🧀 Topping Tower** (Mozzy): Double Cheese, Hot Sauce Helpers and Lucky Basil power-ups. **🥤 Fizzy Pop Soda**: a free soda with a few coins every 3 minutes, plus Zoomy Soda. **🔥 The Game Oven** (Granny Garlic): your Game Book. **🎩 Hat Hut** (Sir Meatball): hats and the My look mirror.
- **100 clicker games across 20 rarities** (Common · Uncommon · Shiny · Rare · Super Rare · Sparkly · Epic · Mega · Legendary · Ultra · Mythic · Magical · Cosmic · Galactic · Cheesy Secret · Golden Crust · Diamond Dough · Royal Pepperoni · Celestial · Infinity Pizza) — Pepperoni Popper, Toss the Dough (too high!), Pineapple Argument, Oven Goblin, Seagull Heist, Disco Pepperoni, Robo-Chef 3000, The Pizza Kraken, The Cheese Wizard, Infinity Pizza Portal, Pizza Cat Supreme, Chicken Snack Time, Queen Clucksalot's Golden Eggs, Chickens in Space!, The Rainbow Chicken, The Infinite Pizza and more. Every game is gentle: nobody ever gets bonked, squished or hurt. Each has its own tap target, 3 upgrades (more per tap, helpers, a multiplier or "CHEESY" ×5 taps), 9 funny goals with bonus coins, and its own sounds. Duplicates give a game a ⭐ (+25% points, up to 5).

---

## 🕹️ Emmy's Clawmania

A round neon arcade hall that **you walk around in** (the Pet Pals onesie avatar — a chicken onesie until you pick a look there; joystick on the left of the screen, arrow keys/WASD (↑ ↓ walk, ← → turn — the camera always looks the way you face), or tap the carpet; walk up to a machine and its card pops up, Enter/Space or tap it again to play; the **👕** button opens the look mirror to change your onesie, colors, hair and more — one look shared with Pet Pals and Card Catastrophe) with **8 claw machines**, a **🧽 Polish the Glass** job booth and the **🎟️ Prize Counter**. This one is deliberately the *most realistic* 3D in the collection: physically based materials (car-paint cabinets, chrome posts, reflective glass with streaks, sheen plush, glossy capsules), soft shadows, filmic tone mapping and bloom on the LED strips and marquees.

- **Real claw physics.** Capsules are little physics balls that stack, roll and bump. The claw opens, sinks until a prong or its palm touches something, closes (each prong stops when it meets a capsule) and lifts. Grip depends on how **centred** you were, how **deep** the prongs got and the machine's own grip — weak grips can slip on the way up, with the jolt at the top, or while it carries the prize to the chute. Capsules that get bumped into the chute count too! A light straight down inside the cabinet casts the claw's shadow, just like a real machine, and **👀 Side peek** (or dragging) lets you line it up from the side. 20-second timer, joystick and DROP button move on the 3D cabinet as you play.
- **Try until you win:** every miss gives 🎟️ 1 and fills that machine's **🍀 Lucky Meter** (4–7 stars) — when it's full, the next try is a **⚡ SUPER GRIP** that holds on tight.
- **Mystery capsules:** you never know what's inside — tap 3 times to twist it open, the halves fly apart, the paper wrapping bursts into confetti and the prize rises in a beam the colour of its rarity. Each machine hides one **🌟 golden capsule** (always Epic or better).
- **8 machines:** 🌞 Sunny Scoop (2 coins, easiest) · 🐔 Cluck Claw (all chickens!) · 🍬 Candy Crane · 🐙 Ocean Grabber · 🎄 **Jingle Claw (NEW for Christmas)** · 🚀 Galaxy Grabber · 👑 Golden Claw (Rare+ only) · 🌈 Mega Rainbow (Epic+ only, best Cosmic odds). Odds are printed on every machine.
- **7 rarities:** Common · Uncommon · Rare · Epic · Legendary · Mythic · Cosmic. **42 capsule prizes** (6 themes × one of every rarity) and **25 Prize Counter prizes** for tickets — including the NEW 🎄 Holly Jolly Snow Globe, 🛷 Santa's Sleigh and a Giant Chicken Plush.
- **Every prize is a toy** in the Play Room (8 ways to play): rub plushies to pet them (hearts + happy squinty eyes), swipe to spin, tap to bounce, tap to glow, tap to play a song note by note, drag to shake snow globes, wind up hoppers, and press-and-hold faceless squishies.
- **Coins:** start with 30; tap the wandering **🐔 chickens** (each lays an egg full of 1–3 coins, the golden hen 5), do the **🧽 Polish the Glass** job (rub smudges off a machine's glass for 30 s — 1 coin per spot, +3 for a clean window), and grab the **🎁 free coins** gift every 3 minutes. Tickets come from every win (more for rarer prizes, 1.5× for doubles) and every miss.
- **📖 Prize Book** with 3D thumbnails, tabs per theme, and "Start over" (asks first, in-page).

---
## 🐾 Emmy's Pet Pals

A cozy backyard (same cel-shaded toon look as Pizza Plus) with a picket fence, a little cottage, a pond and the **💞 Love Nest** arch. **You walk around it** — joystick on touch screens, arrow keys / WASD, or tap the grass — and tap a pet to walk over and snuggle in close.

- **You, in a style all your own:** Pet Pals people are smooth "clay chibis" (soft shading, no outlines, giant heads) in a **cozy animal onesie** with the hood up — bunny, kitty, bear, chicken, frog, dino, unicorn or panda. **👕 My look** has a turning mirror: onesie, color, skin, hair color + style, eyes, glasses/bow/flower/freckles, bottoms and shoes. You even hold the leash on walkies.
- **They love you SO much:** pets keep running over to visit you (more love hearts = more visits), say hi with hearts when you walk past, come running when you press **📣 Here, pets!**, and any pet can **🐾 Follow me** around the yard. Pets are yours forever — there's no way to give one away.

- **Care, kept simple:** four gentle needs (🍎 Tummy · 🎾 Fun · 🫧 Clean · 💤 Energy) and big buttons: **Feed** (10 snacks — every pet has a ⭐ favorite to discover), **Play** (fetch!), **Bath** (rub to make bubbles, then a sparkly rinse), **Walk** (a short **20-second** trot down a flowery path — tap flowers, butterflies and coins, and say hi to the chickens), **Nap**, **Tricks** and **Dress up**. **Rub a pet with your finger to pet it.** Pets never get sad or sick — when a need runs low they just think about it in a little bubble.
- **Bonding — super easy:** pets level up to **10 ❤️ love hearts** from *everything*: cuddles (rubbing and tapping them), just hanging out together in the yard, visits, and care (feeding, fetch, baths, walks, naps, tricks, treats and shows — care gives the biggest boosts). Care is a bonus, never required: a pet earns a heart every half-minute or so even if you never feed it. New tricks to learn (Spin, Big Jump, Wiggle Dance, Roll Over, Super Flip); babies grow up at 2 ❤️.
- **🏘️ Pet Town:** walk out your gate and down the path to a plaza with a heart fountain and wandering chickens. Walk into any of five stores (each with a pet shopkeeper): the **🏠 Adoption Center** (Nurse Penny — the pets for adoption wait on cushions), **🎀 Pet Boutique** (Madame Fluff), **🧁 Treat Bakery** (Baker Bawkley sells Love Treats and Rainbow Cupcakes that grow love hearts), **📖 Pet Book Library** (Professor Hoot) and the **🎪 Pet Show Tent** (DJ Cluck). **🚀 Go to…** zooms you anywhere.
- **Coins are hard to earn** (on purpose): 1 per care, a few on walks, small paw coins now and then, and the **🎪 Pet Show** — your pet does tricks on stage, you tap them back in the same order; 4 rounds pay 1 + 1 + 2 + 3 coins.
- **💞 Love Nest:** two grown-up pets with 3 ❤️ walk to the nest, big hearts pop up over them, a **golden light beams down from the sky** and a baby pet appears. Babies are usually like a parent but can be a **surprise pet one rarity higher** (more bond hearts = better chance), sometimes ✨ sparkly.
- **100 pets across 12 rarities** — Common · Uncommon · Rare · Super Rare · Epic · Legendary · Mythic · Magical · Cosmic · Rainbow · Diamond · Heavenly — from Puppy, Kitty, Bunny, Chicken, Sheep, Turtle and Ladybug to **Elephant** and **Cassowary** (both starter picks too!), Tiger Cub, Octopus, Caterpillar, Jelly Slime, Super Chicken, Kitsune, Dragon Chicken, Wizard Cat, Candy Pony, Comet Kitty, Diamond Chicken and the Love Angel Kitty. Each one is a procedural 3D toy (patterned fur, shells, trunks, manes, tentacles, capes, fairy wings…) with its own voice.
- Adoption always has at least one chicken (and usually an elephant or cassowary), Boutique hats work on any pet, plus the **📖 Pet Book** and **🐾 My Pets** (up to 16 play in the yard; the rest rest inside).

---
## 🃏 Emmy's Card Catastrophe

A cozy, realistic 3D **card shop you walk around in** — oak floor, green wallpaper, warm lamps, Christmas lights, snow falling outside the windows — run by **Penny Pecks**, a shopkeeper hen in glasses and a bow tie. Walk with the joystick, arrow keys / WASD, or tap the floor; tap a stand to walk over to it; drag to look around. You are your Pet Pals person (same onesie and look!) — tap **👕** to change your look right in the shop. Chickens wander the shop.

- **6 original sets, 168 cards:** 🏝️ **THE ISLEE** (Emmy's mysterious island set — the Islee Guardian, the Mist Whale and THE GOLDEN ISLEE), 🐔 Cluck Club (all chickens!), 🍭 Sugar Rush, 🚀 Starlight Voyage, 🦄 Dreamweave (the luckiest pack) and 🎄 **Jolly Jingle (NEW for Christmas)**. Every set has 24 cards; every card has friendly stats (💗 Cuteness · ✨ Sparkle · 🤗 Snuggle) and a little story.
- **12 rarities:** Common · Uncommon · Rare · ✦ Holo Rare · Epic · Legendary · Mythic · ♔ Golden Secret · ◈ Diamond · ✺ Rainbow Secret · ✵ Galaxy Secret · ♚ Crystal Crown. The big ones are *hard* on purpose (a Golden Secret is 0.12–0.2% per card, a Crystal Crown 0.01–0.025%); the odds are printed on every pack, on the wall poster and in the Binder. The **🍀 Lucky Star meter** promises a Holo Rare or better at least every 5 packs.
- **Pack opening is the star:** a pillowy foil pack floats in — swipe across the top (or tap it 3 times) to rip it open, the cards slide out face-down and you flip them one at a time, **best card last**. Shiny cards glow through the back before you flip them; Legendary and up shake and charge up first, then burst into light rays, sparkles and confetti. Holo cards use a real foil shader — rainbow bands, a glare stripe and glitter that slide around as the card tilts (Golden Secrets shimmer gold).
- **📖 Binder:** every card by set (❔ for ones you haven't found), counts, NEW tags, an Odds tab, and tap any card to see it big — drag to tilt it and watch the holo move. "Start over" asks first, in-page.
- **Coins:** start with 40. Sell extra cards to Penny (you always keep one of each), do the **🗂️ Sorting Job** (tap the right set box for 30 s — every card = 🪙 1 plus a 🪙 5 thank-you), tap the **🐔 chickens** for eggs full of coins (the golden hen lays 8), grab a **🎁 free pack** every 3 minutes, and finish a set for a 🪙 50 bonus.

---
## 🏓 Emmy's Ponging 'Round

Classic pong, decked out your way — a friendly bot match (or a two-player match on the same screen!) you can make completely yours, with coins to earn and a shop full of goodies.

- **👥 Two Players mode** — same-screen versus: player 1 (bottom) uses **A / D** or the mouse, player 2 (top) uses **← →**. On an iPad each kid just drags a finger on their own half — both at once. Player 2 gets asked for a name once, and their names float above each paddle. First to 7; vs matches don't touch your bot win streaks.
- **16 bot levels, all open** — Tiny Tap → Sunny Start → Breezy → Bubbly → Cheery → Hoppy → Zippy → Comet → Super → Rocket → Mega → Super Nova → Ultra → Starblazer → Mega Champion → **Legend**. Higher levels = faster paddle, smarter prediction, a quicker puck, and first to 3 / 5 / 7 / 9 / 11. Beaten levels get a ⭐; wins and your best 🔥 streak are saved.
- **🫧 Power-up bubbles** drift around mid-field: bounce the puck through one and whoever hit it last gets the power right away — 🌈 Big Paddle, 🐌 Slow Drift, 🤝 Buddy Paddle, 🛟 Rainbow Net (saves one puck), 🚀 Zoom Shot, ✌️ Bonus Puck (can only score for you) and 🪙 Coin Bubble (+3). Every power helps its owner; none pick on the other player. On levels 1–4 only you can pop them; from level 5 the bot can too. The menu's **🫧 Power-ups** button explains each one and turns them off for classic pong.
- **🪙 Coins:** +1 per point you score, a win bonus of 4 + 2 × level (+10 the first time you beat a level), +2 for a good try, +5 for a two-player match, and a 🎁 free gift of 15 every 3 hours. You start with 20.
- **🛍️ Shop:** 46 things to buy — themes (Snowy Christmas 🎄, Chicken Coop 🐔, Unicorn Dream, Lava Land, Aurora Lights, Pizza Party), rims (Twinkle Lights, Rainbow Glow, Fluffy Feathers…), paddles (Chicken Buddy, Candy Cane, Gingerbread, Pizza Slice…), pucks (Chicky, Golden Egg, Ornament, Ringed Planet…), **puck trails** (Sparkle Dust, Rainbow Road, Chicken Feathers…) and **score pops** (Confetti, Heart Burst, Chick Party 🐣…). Prices 30–80; everything you buy is yours forever.
- **Style It:** pick from everything you own — the original 8 themes, 6 rims, 8 paddles and 8 pucks stay free (**Galaxy**, **Periwinkle**, Candy Pop, Beach Ball, Fireball…). New buys wear a NEW ✨ tag. The rim color also tints the center line and hit sparks. Every style has a live preview card drawn by the same code as the game.
- **Controls:** mouse, finger drag, ← → or A / D (keyboard paddles glide — a tap is a small nudge); Esc pauses.
- **🔄 Turn the field:** the menu's Paddles button switches between top & bottom and classic left & right (steer with ↑ ↓ or W / S; in two-player, left = W / S and right = ↑ ↓).

---
## 🐜 Emmy's Ants Eat Pixel Art

A cozy no-timer puzzle: send swarms of colored ants to munch a pixel-art masterpiece, one shade at a time. Ants can only eat pixels they can **reach from the outer edge** of the picture — so the order you deploy your colonies is the whole game: clear a path to the colors buried underneath.

- **🖼️ Ten Van Gogh pictures** — Starry Night, Sunflowers, Café Terrace, Irises, Wheatfield with Cypresses, Almond Blossom, Starry Night over the Rhône, The Bedroom, Olive Trees and The Mulberry Tree, each redrawn as a 24×24–32×32 pixel puzzle with 6–12 shades. Every level is data (a character grid + palette), so new pictures are just more rows.
- **🐜 Colonies, not clicks.** Each color is an ant colony with exactly as many ants as it has pixels. Tap a colony to commit its ants — they swarm the exposed pixels, nibble them away (with crumbs and a happy pop), and carry chunks home.
- **4 spots, and no take-backs.** Four deployment slots. Once you commit a color, it's **stuck in its spot until every pixel of that color is gone** — you can't send it home. A committed colony whose pixels are still buried just waits and wiggles (and auto-resumes the moment a path opens). Fill all four spots with stuck colonies and the picnic is over — the whole game is picking the right *sequence* to keep unblocking colors.
- **👀 Plan your bites.** Hover a colony to glow every pixel of that color it can reach *right now*; the tray also says how many are in reach or **buried!**. A progress bar and a 🍽️ counter keep track of the munching.
- **✨ Little celebrations** — clearing a color sparkles the whole picture and frees its spot; eating the last pixel rains confetti and stamps the picture as cleared. Cleared pictures, sound and your place are saved.
- **Controls:** tap/click a colony chip (or press **1–9**), **R** to restart, ◀ ▶ to browse pictures.

---
## 🎨 Design decisions

- **3D toys everywhere.** Every toy is a procedural 3D model (real lighting/reflections, no asset files, generated at runtime so it works offline), in the Fidget Zone and as thumbnails on cards, trays, the shop, box reveals and the Rarity Guide. Emoji is only the fallback when WebGL isn't available.
- **Nothing that squishes ever pops.** Squishy toys deform and spring back with a happy sparkle at max squish — no sad bursting.
- **Kid-friendly, never predatory.** Mystery boxes use coins only (no real money), print their odds, always let you keep what you pull, use a *visible* pity meter, and have no dark patterns or FOMO timers.
- **Trading is the heart.** The shop (buy at ~0.85× value, with rarer toys showing up often) and boxes are coin *sinks*; trading and haggling are the best ways to grow your collection.
- **Warm, encouraging tone.** The buddy's dialogue is cheerful and forgiving — declining or cancelling never has a penalty.
- **Persistence.** Coins, inventory, collection, character, and settings are saved to `localStorage` (per domain).

---

## 🛠️ Tech & development

Plain **HTML/CSS/JavaScript** (ES modules) bundled with **[Vite](https://vitejs.dev)** — no frameworks. The only runtime dependency is **Three.js**, and it's dynamically imported into its own chunk that loads *only* when the Fidget Zone opens, so the base game bundle stays small.

```bash
npm install
npm run dev      # hot-reload dev server at http://localhost:5191
npm run build    # production build to dist/
npm run preview  # preview the production build
```

### Project layout
| Path | What |
|---|---|
| `index.html` | Landing page — pick Fidget Trading, the Arcade, Dumpling Town, Blind Bag Town or Pizza Plus |
| `game.html` + `src/game.js` | Fidget Trading (UI, state, turns, boxes, fidget zone, chat) |
| `arcade.html` + `src/arcade.js` | Emmy's Arcade hub — HUD, arcade card, prize counter, first-person game harness |
| `src/arcade3d/world.js` | The walkable 3D hall: room, trusses, lights, cabinets, kiosk, prize counter, character, controls, camera fly-in |
| `src/arcade3d/games1.js` … `games4.js` | The 20 first-person 3D games + the 2 jobs (each is a `{create(api) → {scene, camera, update…}}` controller) |
| `src/arcade3d/lib.js` | Shared Three.js helpers — textures, materials, particles, the human-faced kid character, shaped plushies |
| `src/arcade-prizes.js` + `src/canvas2d.js` | Prize catalog, snack menu, the two card sets with SVG art generator, and the interactive prize views |
| `dumplings.html` + `src/dumplings.js` | Emmy's Dumpling Town hub — shops, coins, steamer odds, collection shelf, chickens, look |
| `src/dumpling3d/models.js` | Procedural dumplings (lathe/crescent dough surfaces, faces, toppings), the 221-kind catalog, squish deformer, pull-apart halves, steamer, chickens |
| `src/dumpling3d/town.js` | The walkable town, enterable shop interiors, your house's display shelves, townsfolk, deliveries, coins, chickens and eggs |
| `src/dumpling3d/catch.js` | The Dumpling Catch booth game |
| `src/dumpling3d/table.js` | The play table — steamer reveal, squish, pull apart |
| `blindbags.html` + `src/blindbags.js` | Emmy's Blind Bag Town hub — your name, talking shopkeepers, shops, odds, collection book, chickens, carts, look |
| `src/blindbag3d/models.js` | The 269-toy catalog, rarities, finishes, procedural toys with kawaii faces, the foil blind bag, the dino egg |
| `src/blindbag3d/play.js` | The way each series plays (concert, eggs, keepy-uppy, petting, hatching, slime, swimming…) |
| `src/blindbag3d/stock.js` | The Stock the Shelves job |
| `src/blindbag3d/town.js` | The walkable town, the stores and their interiors, your house shelves, the chicken yard, townsfolk, speech bubbles, carts |
| `src/blindbag3d/open.js` | Tearing open a bag and playing with the toy |
| `src/blindbag3d/glow.js` | The Glow-Up station — scrub, brush and decorate a face |
| `src/blindbag3d/catch.js` | Bag Catch — the booth catching game |
| `pizza.html` + `src/pizza.js` | Pizza Plus — HUD, shops, boxes, Game Book, save |
| `src/pizza3d/toon.js`, `models.js`, `town.js` | The cel-shaded look (toon materials + outlines), models, and the plaza |
| `src/pizza3d/open.js`, `clicker.js`, `games*.js`, `audio.js` | Box opening, the shared clicker engine, the 100 clicker games, sounds & music |
| `pets.html` + `src/pets.js` | Pet Pals — HUD, needs, bonding, adoption, Love Nest, boutique, Pet Book, save |
| `src/pet3d/catalog.js`, `models.js`, `yard.js`, `town.js`, `avatar.js`, `audio.js` | The 100 pets + 12 rarities, the pet builder (faces, fur patterns, ears, tails, wings, hats), the backyard / walking / walk / light-beam scenes, Pet Town + the five store interiors, your clay-chibi onesie avatar, pet voices & lullaby |
| `cards.html` + `src/cards.js` | Card Catastrophe — HUD, coins, buying/opening packs, Binder, selling, sorting job, gifts, save |
| `src/card3d/data.js`, `art.js`, `meshes.js`, `opener.js`, `inspect.js`, `shop.js`, `sort.js`, `fx.js`, `audio.js`, `stage.js` | The 6 sets / 12 rarities / odds, canvas-drawn card faces and foil packs, holo-shader cards, the pack opener, card close-up, the walk-around shop, the sorting job, effects, sounds, renderer |
| `ponging.html` + `src/ponging.js` | Ponging 'Round — menu, match loop, bot AI, canvas renderer, Style It picker, save |
| `src/ponging/catalog.js` | The style catalog: 14 themes, 12 rims, 15 paddles, 16 pucks, 7 trails, 7 score pops (shop items carry a `price`) + the 16 bot levels |
| `ants.html` + `src/ants.js` | Ants Eat Pixel Art — canvas renderer, ant swarm animation, colony tray, commitment slots, restart, win/lose sheets, save |
| `src/ants/logic.js` | The pure, deterministic rules: exposure/reachability, commitment deploy (no recall), eat, win/lose, solvability probe |
| `src/ants/levels.js` | The five Van Gogh pictures as character grids + palettes (validated on import) |
| `src/lookmirror.js` | The shared 👕 look mirror (Clawmania + Card Catastrophe) — edits the same `emmy.pets.avatar` look Pet Pals uses |
| `src/toys.js` | Toy catalog, rarity tiers, and trade/offer/box logic |
| `src/fidget3d.js` | Lazy-loaded Three.js scene — procedural 3D toy archetypes |
| `clawmania.html` + `src/clawmania.js` | Clawmania — HUD, coins/tickets, station cards, claw controls, capsule reveals, Prize Counter, Prize Book, polishing job, save |
| `src/claw3d/data.js`, `machine.js`, `clawview.js`, `hall.js`, `models.js`, `reveal.js`, `play.js`, `polish.js`, `thumbs.js`, `stage.js`, `audio.js` | The catalog (7 rarities, 8 machines, 67 prizes), the cabinet + capsule physics, playing a claw, the neon hall + chickens, procedural prize/capsule/chicken models, capsule opening, the Play Room, the glass-polishing job, 3D thumbnails, the shared renderer (bloom, shadows, adaptive quality) and sounds/music |
| `mockups.html`, `mockup-a.html`, `mockup-b.html` | Early design mockups (kept for reference) |
| `.github/workflows/deploy.yml` | Auto-builds & deploys to GitHub Pages on push to `main` |

### Deployment
Pushing to `main` triggers a GitHub Actions workflow that builds the site and deploys it to GitHub Pages automatically.

---

*Made with 💜 for Emmy.*
