# Making the pictures

Everybody in the game, every place and every scene is a picture made by FLUX.2 [klein] 4B, a free model (Apache 2.0) that runs on an ordinary computer. No paid service is involved, and nobody in them is real.

| File | What it is |
|---|---|
| `people.txt` | Everybody who can turn up: name, age, and who they are. The same words always make the same person |
| `scenes.txt` | Places, rooms and events |
| `things.txt` | Things you can pick up |
| `paint.py` | Makes them, one at a time |
| `halves.py` | Used by `paint.py` for anything made from words alone. It reads every description first, puts the reader away, then paints, so the two are never in memory together |
| `web.py` | Shrinks them for the game, and writes `web/js/game/looks.js` (what everybody's wearing) from the words in `people.txt` |

## To make some

```
pip install openvino-genai pillow numpy
# the model: OpenVINO/FLUX.2-klein-4B-int8-ov from Hugging Face, about 8 GB. Set HF_HUB_DISABLE_XET=1 if the download is refused
python paint.py <model folder> <out folder> people carol joe     # or: people, scenes, things, hurt, turned
python web.py <out folder> ../../../web/pics ../../../web/js/game/looks.js
```

From 80 seconds to four minutes each on four cores, depending on the processor. They're painted in the order you ask for them. Anything already made is skipped, so delete the picture to make it again. If a face comes out wrong, change the words a little, or try `SEED=1`.

`hurt` and `turned` start from the finished portrait, so they're the same person.

## Keeping it all one world

Every picture ends with the same few words about the light: cold blue from one side, a warm lamp from the other. Leave those alone, and new ones will match.
