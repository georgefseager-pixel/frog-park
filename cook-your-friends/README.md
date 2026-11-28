# 🍳 Cook (For) Your Friends

A portrait phone game. You run a cosy little restaurant, surrounded by your animal neighbours.
You serve them lovely food. The meat is... locally sourced.

It's an Overcooked-style cooking game from a top-down isometric view, in chunky low-poly 3D.
The plan is to lure customers away, chop them up, cook them into the dishes, and serve those
dishes to the other customers without anyone noticing.

**So far:** the restaurant (shopfront and kitchen), the chef, and the controls, with a
little prep checklist that walks you through them. Customers, recipes, orders, cooking and
the dark part come next.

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
| Grab: pick up, put down, take from a crate, plate food, bin it | **Grab** (big yellow button) | Space or J | A |
| Use: hold to chop on a chopping board | **Use** (hold) | Hold E or K | Hold X |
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
  the dining room, and there are café doors at each end marked STAFF ONLY.
- **Walk-in freezer:** in the back corner, through a heavy door, out of sight of the dining
  room. It's empty for now apart from a chest freezer, some shelves, frost on the floor...
  and a rail of meat hooks.
- **Shopfront:** a wooden-floored dining room with four gingham tables and two little round
  ones, the till by the door, plants, pictures of the regulars (a bear, a cat, a frog) and
  a specials board: Friendship Stew, Neighbour Pie, Mystery Burger.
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
| `js/world.js` | Restaurant layout (map at the top of the file), walls, doors, furniture, collisions |
| `js/stations.js` | What each kitchen station looks like |
| `js/kitchen.js` | Items and what Grab / Use do at each station |
| `js/player.js` | Movement, dash, collisions, animation (walking, carrying, chopping) |
| `js/input.js` | Touch stick and buttons, keyboard, controller |
| `js/ui.js` | Toasts, button labels, the prep checklist, particles |
| `js/sound.js` | Made-up sound effects (WebAudio) |
| `js/main.js` | Renderer, the isometric camera, and the game loop |
