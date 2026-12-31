"""Makes the game's pictures with FLUX.2 [klein] 4B, a free and open model (Apache 2.0) that runs on an ordinary processor.
   See tools/art/paint/README.md. python paint.py <model folder> <out folder> people|hurt|turned|scenes|things [name …]"""
import os, sys, time, zlib
import numpy as np, openvino as ov, openvino_genai as g
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); M, OUT, WHAT, *ONLY = sys.argv[1:]
LIGHT = 'Warm lantern light on the left side of the face, soft fill, cool blue dusk light on the right edge, light sources out of frame'
FACE = 'Cinematic film still from a gritty British zombie apocalypse drama. Head and shoulders portrait of {who}, {age} years old. An invented ordinary person, unglamorous, natural matt skin, looking just past the camera. ' + LIGHT + ', plain dark slate-grey background out of focus. 85mm lens, shallow depth of field, muted colours, fine film grain. No text, no lettering.'
HURT = 'The same person in the same clothes, pose and light, but badly hurt: a grubby bandage round the head with a little dried blood, a bruised and swollen cheek, a split lip, dirt and sweat, exhausted, in pain. Same face, same hair, same background.'
TURNED = 'The same person, {who}, in the same clothes and pose, but now one of the walking dead: their own skin colour gone ashen, dull and mottled, sunken dark eye sockets, clouded pale eyes, slack open mouth with dark dried blood round it, dirty tangled hair, torn filthy collar. Cold grey-blue light, muted colours. Same face, same features, same skin tone underneath, same background.'
# Whatever somebody wears on their head stays on. A bandage round it took a turban off and pushed headscarves back
HATS = ('headscarf', 'turban', 'cap', 'beanie', 'hat')
def hat(who): return next((h for h in HATS if h in who.replace(',', '').split()), None)
def hurt(who):
    h = hat(who); return HURT if not h else HURT.replace('a grubby bandage round the head with a little dried blood, a bruised', 'a small cut over one eyebrow with a little dried blood, both eyes open and unhurt, a grazed, bruised').replace('Same face, same hair,', f'The {h} stays on exactly as it is, covering the same amount of hair, with no bandage, plaster or dressing anywhere. Same face, same {h},')
def turned(who):                                                       # and they still look like themselves: 'ashen' alone turned everybody the same grey-white
    h, t = hat(who), TURNED
    if 'Black' in who: t = t.replace('their own skin colour gone ashen, dull and mottled', 'still clearly the same dark brown skin, dull, dry and bruised, with patches of grey').replace('Cold grey-blue light, muted colours. Same face, same features, same skin tone underneath', 'Low cold light, muted colours. Same face, same features, exactly the same dark brown skin tone')
    if h: t = t.replace('dirty tangled hair, torn', f'the same {h} still on and covering the same amount of hair, dirty and frayed, torn')
    elif 'shaved head' in who: t = t.replace('dirty tangled hair', 'the same shaved head, dirty')
    return t.format(who=who)
SCENE = 'Cinematic wide film still from a gritty, realistic British zombie apocalypse drama set in London. {what}. Natural light, muted colours, deep shadows, atmospheric, 35mm lens, fine film grain. Nobody’s face is visible. The electricity is off, every lamp and bulb is dead. No signs, no text, no lettering, no logos.'
THING = 'Studio photograph of {what}, worn and used, seen from slightly above, centred with space all round it, on a plain dark slate-grey background, one warm lantern light from the left and a cool rim light on the right, muted colours, fine film grain. No text, no lettering, no logos.'
SIZE = dict(wide=(896, 640), place=(832, 512), tall=(640, 1152), square=(640, 640))
def rows(f): return [[x.strip() for x in l.split('|')] for l in open(f'{HERE}/{f}.txt', encoding='utf-8') if '|' in l and not l.startswith('#')]
def jobs():
    if WHAT in ('people', 'hurt', 'turned'):
        for n, age, who in rows('people'): yield n.lower(), *((640, 768) if WHAT == 'people' else (480, 576)), dict(people=FACE.format(who=who, age=age), hurt=hurt(who), turned=turned(who))[WHAT], None if WHAT == 'people' else f'{OUT}/people/{n.lower()}.png'
    if WHAT == 'scenes':
        for n, shape, what in rows('scenes'): yield n, *SIZE[shape], SCENE.format(what=what[0].upper() + what[1:]), None
    if WHAT == 'things':
        for n, what in rows('things'): yield n, 384, 384, THING.format(what=what), None
todo = [j for j in jobs() if (j[0] in ONLY if ONLY else not os.path.exists(f'{OUT}/{WHAT}/{j[0]}.png'))]; os.makedirs(f'{OUT}/{WHAT}', exist_ok=True)
if ONLY: todo.sort(key=lambda j: ONLY.index(j[0]))                      # in the order they were asked for
seeded = lambda n: zlib.crc32(n.encode()) % 99991 + int(os.environ.get('SEED', 0))
if WHAT not in ('hurt', 'turned'):                                      # from words alone: a half at a time (halves.py), in half the memory
    import halves; print(len(todo), WHAT, 'to do', flush=True); halves.paint(M, [(n, w, h, words, seeded(n)) for n, w, h, words, _ in todo], OUT, lambda n, im: Image.fromarray(im).save(f'{OUT}/{WHAT}/{n}.png'))
    sys.exit()
pipe = g.Image2ImagePipeline(M, 'CPU'); print(len(todo), WHAT, 'to do', flush=True)
for n, w, h, words, ref in todo:
    while os.path.exists(f'{OUT}/pause'): time.sleep(2)                 # so tests can have the machine to themselves
    if ref and not os.path.exists(ref): print('no picture of', n); continue
    t = time.time(); kw = dict(width=w, height=h, num_inference_steps=4, rng_seed=seeded(n))
    im = pipe.generate(words, ov.Tensor(np.array(Image.open(ref).convert('RGB').resize((w, h), Image.LANCZOS), dtype=np.uint8)[None]), **kw)
    Image.fromarray(im.data[0]).save(f'{OUT}/{WHAT}/{n}.png'); print(n, round(time.time() - t), 's', flush=True)
