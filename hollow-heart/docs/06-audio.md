# Audio

## Direction

Victorian music hall meets a toy box. Light, bouncy and melodic for exploring; tense and driving in court;
tender for the brothers. **Instrument palette:** music box, celesta, harpsichord, pizzicato strings, accordion,
clarinet, bassoon, tuba, brushed snare, glockenspiel, and a toy piano for Tiggle. Nothing modern-sounding.

## The musical clue

**"Pop Goes the Weasel"** (traditional, public domain) is the game's secret. It's the tune in Spring-Heeled Jack's
music box, and it's what Dr. Wadding hums.

- Prologue, Case 2's blackout, Case 3's flashback: played on a **detuned, slowing music box**: eerie.
- **Dr. Wadding's character theme** is the same melody, slowed down, in a gentle major key, on warm strings: a
  kindly bedside tune. Nobody will notice on a first play. On a replay it's chilling.
- At his unmasking, his theme collapses into the detuned music-box version mid-phrase.

The motif is always made **in code** (never generated), so the melody is exactly right every time.

## Music list (14 tracks + 3 motifs)

| ID | Track | Use | Brief |
|---|---|---|---|
| `title` | **Londown** | Title screen | Wistful waltz; music box intro, then strings and accordion; the city's bells quote "Oranges and Lemons" (public domain) |
| `friggle` | **Manners First** | Friggle's theme, lodgings, calm story | Jaunty, polite, clarinet melody over pizzicato; a bow at the end of each phrase |
| `tiggle` | **Clerk of the Scrapbook** | Tiggle's scenes | The same melody as Friggle's, on toy piano and glockenspiel, a little too fast, a little out of breath |
| `investigate` | **Loose Threads** | Investigation (default) | Curious, mid-tempo, harpsichord and bassoon, light snare |
| `investigate_night` | **The Fluff** | Night/fog investigation | Same theme, sparse, foggy, low clarinet, distant bells |
| `puzzle` | **A Little Puzzle** | Puzzle screen | Thinking music: steady, gently looping, celesta and plucked strings, never distracting |
| `court_lobby` | **The Old Bobbin** | Court lobby | Nervous anticipation, ticking clock motif |
| `court_open` | **Order in the Toybox** | Trial opening, testimony | Formal, stately, a little pompous (Percival's influence) |
| `cross_moderate` | **Pardon Me** | Cross-examination | Driving but restrained, staccato strings, walking bass |
| `cross_allegro` | **I Say!** | Cross-examination once the witness is cracking | Faster, brass enters, Friggle's theme as a heroic counter-melody |
| `pursuit` | **Hang On a Tick** | The final push of each trial | Full-tilt, urgent, all instruments |
| `tension` | **Something in the Fog** | Discoveries, threats, cliffhangers | Low drone, plucked dissonance, the music-box motif's first three notes |
| `wadding` | **Bedside Manner** | Dr. Wadding's theme | "Pop Goes the Weasel", slowed, major, warm strings (see above) |
| `sad` | **Still** | Stillings, the brothers' fight | Solo music box → cello, simple and sad |
| `victory` | **Not Guilty!** | Verdict | Bright fanfare into a celebratory music-hall romp |
| `epilogue` | **Brothers by Choice** | Epilogue, credits | Friggle's and Tiggle's themes together, full arrangement, then music box alone at the end |
| `tiggle_says` | **That's a Fib!** | Case 4 climax | Tiggle's theme reborn as a bold, brassy pursuit theme |

Motifs (always code-made): **Jack's music box** (Pop Goes the Weasel, detuned), **the "I say!" sting**, **the puzzle
solved jingle**.

Tracks are 60–120 s seamless loops with an intro where useful.

## Two ways to make it

**Plan A: PixelLab music** (needs a PixelLab **Tier 2** subscription). Each track is a written style prompt (genre,
tempo, instruments, mood, "instrumental, seamless loop, no vocals"), two takes per call ($0.08), the better take
looped with their loop endpoint. Estimated $1.70 for the takes + ~$1.10 for loops. I can't hear the results, so every
track goes through objective checks (length, loudness, clipping, a seamless loop join: the waveform and spectrum at
the loop point compared numerically) and then a **listening pass by you**: one link with every track, thumbs
up/down. Any thumbs-down gets regenerated. That's the one place I'd ask for five minutes of your time, and it's
optional.

**Plan B: music made in code.** A small built-in sequencer plays tracks written as note data, through Web Audio
instruments built from oscillators, filtered noise, plucked-string synthesis and a little reverb. Melodies use
standard, safe harmonic writing (diatonic, common progressions, voice-leading rules a linter checks), plus the
public-domain tunes above. It'll sound clean, warm and a little retro, closer to a DS game than an orchestra.

**Default:** Plan B is built either way (motifs, blips and SFX need it). Plan A replaces the track list if you
get the subscription.

## Sound effects

Made in code by default (synthesised), or by PixelLab SFX (Tier 1; ~$0.0027/second) where synthesis would sound
cheap (crowd gasps, fire, the steam whistle).

| Group | Sounds |
|---|---|
| UI | tap, back, menu open, page turn, scrapbook open, item get (a crayon scribble + chime), Spare Button found (pop + sparkle), hint bought, save |
| Dialogue | text blips (per character), "I say!" sting, "That's a fib!" sting, slide-in whoosh, shake thud, flash, realisation "ding" |
| Court | gavel ×1 / ×3, crowd murmur, crowd gasp, crowd uproar, teacup crack, teacup refill, testimony title card, verdict confetti |
| Puzzles | puzzle start, correct, incorrect, hint, block slide, cup clink, lever, match scrape, water pour, boat creak, gear turn, lamp on |
| World | footsteps (wood/cobbles), door creak, shop bell, fire crackle, fog wind, river lap, Big Bean chime, factory whistle, machinery, typewriter, phonograph crackle, music-box wind-up, spring boing |
| Characters | Percival's spines bristling, Montague's feathers falling, Quill's ink splash, Pinch's hiss and puff, Tock's whirr and click, Wadding's wool unravelling, hearts waking (a soft heartbeat and chime) |

## Text blips

Every character has a blip voice: a short synthesised tone per typed letter (skipping spaces and punctuation).
Pitch and timbre carry personality:

| Character | Blip |
|---|---|
| Friggle | Mid pitch, soft rounded square wave |
| Tiggle | High, quick, toy-piano pluck |
| Percival | Low-mid, nasal, slightly buzzy |
| Hootleby | Low, slow, breathy |
| Basset | Very low, soft |
| Wadding | Mid, warm sine; **one octave lower, rougher** after the unmasking |
| Mrs. Crumpet | Mid-low, round |
| Pip | High, clipped |
| Tock | Square-wave clicks, perfectly even |
| Narration / Scrapbook | Typewriter tick |

## Mixing rules

- Music sits under dialogue (auto-duck −6 dB while text is typing).
- Three volume sliders (music, effects, blips).
- Every audio cue that carries information has a caption on screen (Tock's recordings, a scream offscreen, the tune).
- Audio starts only after the first tap (browser autoplay rules), so the title screen begins with "Tap to begin."
