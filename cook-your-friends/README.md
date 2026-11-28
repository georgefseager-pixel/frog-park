# 🍳 Cook (For) Your Friends

A portrait phone game. You run a cosy little restaurant, surrounded by your animal neighbours.
You serve them lovely food. The meat is... locally sourced.

It's an Overcooked-style cooking game from a top-down isometric view, in chunky low-poly 3D.
The plan is to lure customers away, chop them up, cook them into the dishes, and serve those
dishes to the other customers without anyone noticing.

**So far:** the restaurant (shopfront and kitchen), the chef, the controls, and customers:
the whole service loop from greeting them at the door to taking their money. A "How it
works" checklist walks you through it. Cooking on the stove, more recipes and the dark part
come next.

## A customer's visit
1. **They arrive** at the front door (a little chime) with a "Table for 1 / 2" bubble. Up to
   three parties queue: one inside the door, the rest out on the pavement.
2. **Greet them:** face them and press Grab ("Follow me"). They follow you around.
3. **Seat them:** face a free table and press Grab ("Sit here"). A pair sits face to face.
4. **They read the menu** for a few seconds.
5. **They wave you over** (🙋, "Ready to order!"). Face the table and Grab ("Take order").
   Each customer picks one dish. The order shows over the table and as a ticket at the top
   of the screen.
6. **Make it:** take veg from the crates, chop it, and put it on a plate.
   - Green Salad 🥬 (£6)
   - Tomato & Onion 🍅🧅 (£8)
   - Garden Salad 🥬🍅🧅 (£11)
7. **Serve it:** carry the plate to their table and Grab ("Serve"). It has to match what
   they ordered.
8. **They eat** (😋). The food disappears bite by bite.
9. **Clear the plates** (🍽️ "All done!"): Grab the table. Dirty plates stack up in your hands.
10. **They ask for the bill** (🧾). Grab the till by the door to print one, then take it to
    their table ("Give bill"). They pay, plus a tip that depends on how quickly you looked
    after them, and leave happy (💖).
11. **Wash up:** drop dirty plates in the sink (Grab), then hold Use to wash them. Clean
    plates go back on the plate stack. You only have 8 plates!

While they wait for you (at the door, to order, for their food, to have their plates
cleared, for the bill), a ring round their bubble runs down from green to red. If it runs
out, they storm off without paying 😠, and any plates they leave still need clearing.

Your takings are at the top right.

## Playing it
It's a web page built for phones, held upright. Put the `cook-your-friends` folder anywhere
that serves web pages (GitHub Pages works) and open `index.html` on your phone. Tap to start
and it goes full screen. To play it like an app, use your browser's **Add to Home Screen**:
it opens full screen and upright, with its own icon. It needs internet the first time, to
load Three.js.

To publish it as a claude.ai artifact, run `python3 bundle.py`. It writes a single
self-contained `dist/index.html`; publish that one file, because artifacts made of several
files won't open on older iPhones.

On a computer you can open `index.html` and play with the keyboard, which is handy for
testing. Make the browser window tall and narrow to see it the way a phone does.

| Action | Phone | Keyboard (testing) | Controller |
|---|---|---|---|
| Walk | Drag anywhere on the left side (a stick appears under your thumb) | WASD / arrows | Left stick / D-pad |
| Grab: pick up, put down, take from a crate, plate food, bin it; greet, seat, take orders, serve, clear, give the bill | **Grab** (big yellow button) | Space or J | A |
| Use: hold to chop on a chopping board, or to wash up at the sink | **Use** (hold) | Hold E or K | Hold X |
| Dash | **Dash** | Shift or L | B or RB |
| Pause | ❚❚ (top right) | Esc or P | Menu (☰) |

You walk the way you push on screen (up is up the screen). The button labels change to say
what they'll do ("Take tomato", "Chop", "Plate it", "Serve"...) and they pulse when there's
something to do. The chef turns to face where they're going. Whatever counter is in front
of them glows: that's what Grab and Use act on.

If you turn your phone sideways, it asks you to turn it back upright.

## The restaurant
- **Kitchen (back):** a row of counters along the back wall with 2 stoves, a sink and 2
  chopping boards. An island in the middle has the plate stack, counters and a third
  chopping board. Crates of tomatoes, lettuces, onions and potatoes stand along the east
  wall, and there's a pedal bin. The pass, with a service bell and heat lamp, opens onto
  the dining room, and there are swinging saloon doors at each end marked STAFF ONLY.
- **Walk-in freezer:** in the back corner, through a heavy door, out of sight of the dining
  room. It's empty for now apart from a chest freezer, some shelves, frost on the floor...
  and a rail of meat hooks.
- **Shopfront:** a wooden-floored dining room with four gingham tables and two little round
  ones, the till by the door (where bills come from), plants, pictures of the regulars (a bear, a cat, a frog) and
  a specials board: Friendship Stew, Neighbour Pie, Mystery Burger. Each table has a number card.
- **Out front:** the pavement, a street lamp, a bench, an "Everyone's welcome :)" chalkboard
  and the sign: COOK *for* YOUR FRIENDS. The "for" is hanging off by one nail.

Walls between you and the camera are cut down to waist height so you can always see in.
Doors swing open as you walk up to them.

## How it's put together
No build step: plain JavaScript files and [Three.js](https://threejs.org) r149 from a CDN.
Everything is built from simple shapes in code, with no model files or sound files.

| File | What it does |
|---|---|
| `js/models.js` | Low-poly building blocks: the character, food, plates, knives, canvas textures, and merging the static scene into a few meshes so it runs well on phones |
| `js/world.js` | Restaurant layout (map at the top of the file), walls, doors, tables and seats, collisions |
| `js/stations.js` | What each kitchen station looks like |
| `js/kitchen.js` | Items (food, plates, dirty plates, bills) and what Grab / Use do at each station |
| `js/customers.js` | Animal villagers, the service loop, patience, paying, speech bubbles and order tickets |
| `js/player.js` | Movement, dash, collisions, animation (walking, carrying, chopping) |
| `js/input.js` | Touch stick and buttons, keyboard, controller |
| `js/ui.js` | Toasts, button labels, the prep checklist, particles |
| `js/sound.js` | Made-up sound effects (WebAudio) |
| `js/main.js` | Renderer, the isometric camera, and the game loop |
