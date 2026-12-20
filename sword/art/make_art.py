#!/usr/bin/env python3
"""Makes the sword game's art from the prompts in STYLE.md.

  python3 make_art.py concept rae|grunt|brute|boss [variant]   concept image  -> concepts/<name>[-variant].png
  python3 make_art.py model rae|grunt|brute [concept.png] 3D model       -> ../models/<name>.glb
  python3 make_art.py remesh rae|grunt|brute              fewer triangles + smaller textures (run after model)
  python3 make_art.py texture flesh                       flesh texture  -> ../textures/flesh.jpg
  python3 make_art.py icons [sheet ...]                    icon sheets    -> sheets/, cut up into ../ui/<id>.png
  python3 make_art.py logo                                title logo     -> ../ui/logo.webp
  python3 make_art.py storylogo                           The Hopping of Rae title -> ../ui/title.webp
  python3 make_art.py story [scene ...]                   cutscene and menu pictures -> ../ui/story/<scene>.webp
  python3 make_art.py storytall [scene ...]               tall ones, for phones held upright -> ../ui/story/<scene>-tall.webp

Needs the OpenAI and Meshy services (their keys are added by the network proxy here; elsewhere set
OPENAI_API_KEY and MESHY_API_KEY).
"""
import base64, json, os, re, sys, time, urllib.error, urllib.request, uuid

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REF = os.path.join(HERE, 'reference')
SUBJECTS = {'boss': 'Boss frog (the base for every boss)', 'merm': 'Mermiggle Mermaggle (the mermaid frog boss)', 'moss': 'Moss (the goblin boss, chapter 2)', 'snow': 'Snow (the white bat boss, chapter 2)', 'mucky': 'Mucky (one of the dog pair, chapter 2)', 'crusty': 'Crusty (the other dog, chapter 2)', 'monkey': 'Monkey (the jungle\'s enemies, and Aurora and Speshul, chapter 3)', 'cornelius': 'Cornelius (the orangutan boss, chapter 3)', 'rosita': 'Rosita (the rose boss, chapter 3)', 'skelefrog': 'Skelefrog (the skeleton boss, and the graveyard\'s skeletons, chapter 4)', 'loveghost': 'Love Ghost (the kind pink ghost boss, chapter 4)', 'gengar': 'Gengar (the grinning ghost boss, and the graveyard\'s ghosts, chapter 4)', 'bunny': 'Bunny (a caged rabbit to rescue)', 'willow': 'Willow (the rabbit scientist who keeps Willow\'s Lab)', 'lop': 'Lop (another caged rabbit, with floppy ears)', 'rae': 'Rae (the hero)', 'grunt': 'Frog grunt (the common enemy)', 'brute': 'Frog brute (the big enemy, also used for bosses)', 'bar': 'Bar (the juice bar on the ship)', 'trinket': 'Trinket shop (the charm stall on the ship)', 'workshop': 'Toy workshop (the toymaker\'s shed on the ship)', 'flesh': 'Flesh texture (what you see inside a frog cut in half)'}


BUILDINGS = ('bar', 'trinket', 'workshop')
DIRECT = ('monkey', 'cornelius', 'rosita', 'skelefrog', 'loveghost', 'gengar', 'willow')   # chapter 3: made at their final size in one call   # the ship's buildings: their own style block, one cheap Meshy call each


def block(heading):
    """The first > quote under a heading in STYLE.md."""
    text = open(os.path.join(HERE, 'STYLE.md')).read()
    part = text.split(heading, 1)[1]
    lines, started = [], False
    for ln in part.splitlines()[1:]:
        if ln.startswith('>'): lines.append(ln[1:].strip()); started = True
        elif started: break
    return ' '.join(lines)


def http(url, data=None, headers=None, method=None):
    for attempt in range(8):
        req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 7: print(e.read()[:500]); raise
            print('busy, waiting', e.code, flush=True); time.sleep(20 * (attempt + 1))


def openai_key(): return os.environ.get('OPENAI_API_KEY', 'sk-proxy')
def meshy_key(): return os.environ.get('MESHY_API_KEY', 'msy-proxy')


def multipart(fields, files):
    b = uuid.uuid4().hex
    out = b''
    for k, v in fields.items():
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, path in files:
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{os.path.basename(path)}"\r\nContent-Type: image/png\r\n\r\n'.encode() + open(path, 'rb').read() + b'\r\n'
    return out + f'--{b}--\r\n'.encode(), 'multipart/form-data; boundary=' + b


def concept(name, variant=''):
    style = block('## Building style block' if name in BUILDINGS else '## Style block')
    subject = block('### ' + SUBJECTS[name])
    prompt = style + '\n\n' + subject
    auth = {'Authorization': 'Bearer ' + openai_key()}
    # subjects drawn from photos: reference/<name>-*.png (kept out of git: see .gitignore)
    refs = sorted(os.path.join(REF, f) for f in os.listdir(REF) if f.startswith(name + '-') and f.endswith('.png')) if os.path.isdir(REF) else []
    if refs:
        body, ctype = multipart({'model': 'gpt-image-2', 'prompt': prompt, 'size': '1024x1024', 'quality': 'high'}, [('image[]', r) for r in refs])
        res = http('https://api.openai.com/v1/images/edits', body, {**auth, 'Content-Type': ctype})
    else:
        res = http('https://api.openai.com/v1/images/generations', json.dumps({'model': 'gpt-image-2', 'prompt': prompt, 'size': '1024x1024', 'quality': 'high'}).encode(), {**auth, 'Content-Type': 'application/json'})
    out = os.path.join(HERE, 'concepts', name + ('-' + variant if variant else '') + '.png')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'wb').write(base64.b64decode(json.loads(res)['data'][0]['b64_json']))
    print(out)


def texture(name):
    prompt = block('## ' + SUBJECTS[name])
    res = http('https://api.openai.com/v1/images/generations', json.dumps({'model': 'gpt-image-2', 'prompt': prompt, 'size': '1024x1024', 'quality': 'high'}).encode(), {'Authorization': 'Bearer ' + openai_key(), 'Content-Type': 'application/json'})
    import io
    from PIL import Image
    out = os.path.join(ROOT, 'textures', name + '.jpg')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    Image.open(io.BytesIO(base64.b64decode(json.loads(res)['data'][0]['b64_json']))).convert('RGB').resize((512, 512), Image.LANCZOS).save(out, quality=85)
    print(out)


MESHY = 'https://api.meshy.ai/openapi/v1/image-to-3d'
SETTINGS = {'ai_model': 'latest', 'should_texture': True, 'enable_pbr': False, 'should_remesh': True, 'topology': 'triangle', 'target_polycount': 20000, 'symmetry_mode': 'on'}


def model(name, src=None):
    src = src or os.path.join(HERE, 'concepts', name + '.png')
    body = {**SETTINGS, 'image_url': 'data:image/png;base64,' + base64.b64encode(open(src, 'rb').read()).decode()}
    if name in BUILDINGS: body.update(symmetry_mode='auto', target_polycount=POLYCOUNT[name])
    if name in DIRECT: body.update(target_polycount=POLYCOUNT[name])   # straight to its triangle count: no remesh call
    if name == 'rosita': body['symmetry_mode'] = 'auto'   # her petals wrap round one way
    if name in ('rae', 'boss', 'merm', 'moss', 'mucky', 'crusty', 'monkey', 'cornelius', 'skelefrog'): body['pose_mode'] = 'a-pose'   # not Snow: her wings stay spread
    auth = {'Authorization': 'Bearer ' + meshy_key()}
    task = json.loads(http(MESHY, json.dumps(body).encode(), {**auth, 'Content-Type': 'application/json'}))['result']
    print('meshy task', task, flush=True)
    while True:
        time.sleep(10)
        t = json.loads(http(f'{MESHY}/{task}', headers=auth))
        print(t['status'], t.get('progress'), flush=True)
        if t['status'] == 'SUCCEEDED': break
        if t['status'] in ('FAILED', 'CANCELED', 'EXPIRED'): sys.exit('meshy failed: ' + json.dumps(t.get('task_error')))
    open(os.path.join(HERE, 'concepts', name + '.task'), 'w').write(task)
    out = os.path.join(ROOT, 'models', name + '.glb')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'wb').write(http(t['model_urls']['glb']))
    if t.get('thumbnail_url'): open(os.path.join(HERE, 'concepts', name + '-meshy.png'), 'wb').write(http(t['thumbnail_url']))
    if name in BUILDINGS or name in DIRECT: shrink(out)
    print(out)


POLYCOUNT = {'boss': 9000, 'merm': 9000, 'moss': 9000, 'snow': 8000, 'mucky': 8000, 'crusty': 8000, 'bunny': 5000, 'lop': 5000, 'rae': 12000, 'grunt': 5000, 'brute': 6000, 'bar': 6000, 'trinket': 6000, 'workshop': 6000, 'monkey': 7000, 'cornelius': 9000, 'rosita': 8000, 'skelefrog': 8000, 'loveghost': 6000, 'gengar': 6000, 'willow': 6000}   # what the game uses: lots of frogs on a phone


def remesh(name):
    """Fewer triangles, same look, from the finished image-to-3D task."""
    auth = {'Authorization': 'Bearer ' + meshy_key()}
    src = open(os.path.join(HERE, 'concepts', name + '.task')).read().strip()
    body = {'input_task_id': src, 'target_formats': ['glb'], 'topology': 'triangle', 'target_polycount': POLYCOUNT[name]}
    task = json.loads(http('https://api.meshy.ai/openapi/v1/remesh', json.dumps(body).encode(), {**auth, 'Content-Type': 'application/json'}))['result']
    print('remesh task', task, flush=True)
    while True:
        time.sleep(8)
        t = json.loads(http(f'https://api.meshy.ai/openapi/v1/remesh/{task}', headers=auth))
        print(t['status'], t.get('progress'), flush=True)
        if t['status'] == 'SUCCEEDED': break
        if t['status'] in ('FAILED', 'CANCELED', 'EXPIRED'): sys.exit('remesh failed: ' + json.dumps(t.get('task_error')))
    out = os.path.join(ROOT, 'models', name + '.glb')
    open(out, 'wb').write(http(t['model_urls']['glb']))
    shrink(out)


def shrink(path, size=1024, quality=85):
    """Re-encode a GLB's textures as smaller JPEGs (phones, download size)."""
    import io, struct
    from PIL import Image
    d = open(path, 'rb').read()
    jl = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + jl])
    bin_ = d[20 + jl + 8:]
    views = [bytes(bin_[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in j['bufferViews']]
    for img in j.get('images', []):
        im = Image.open(io.BytesIO(views[img['bufferView']])).convert('RGB')
        if max(im.size) > size: im = im.resize((size, size), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=quality)
        views[img['bufferView']] = buf.getvalue(); img['mimeType'] = 'image/jpeg'
    out = b''
    for v, data in zip(j['bufferViews'], views):
        out += b'\0' * (-len(out) % 4)
        v['byteOffset'] = len(out); v['byteLength'] = len(data); out += data
    out += b'\0' * (-len(out) % 4)
    j['buffers'][0]['byteLength'] = len(out)
    js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out
    open(path, 'wb').write(glb)
    print(path, len(glb) // 1024, 'KB')




# Sixteen icons to a sheet (one image call each). Each entry: (id, what to draw). `rae` sheets also get
# the Rae concept as a reference so her face is hers.
ICON_SHEETS = {
    'items1': [
        ('carrot', 'a giant orange carrot shaped like a sword, leafy green top as the handle'),
        ('knife', 'a little rounded butter knife with a pat of yellow butter on it'),
        ('twin', 'two silver swords crossed in an X'),
        ('fork', 'a shiny silver dinner fork, standing upright'),
        ('prop', 'a propeller beanie hat, rainbow propeller on top'),
        ('rubber', 'a bendy pink rubber toy sword, wobbly'),
        ('wand', 'a magic wand with a big yellow star on top and sparkles'),
        ('fire', 'a bottle of red hot sauce with a little chilli pepper'),
        ('ice', 'a pale blue ice lolly on a stick, frosty'),
        ('zap', 'a striped stripy sock with little yellow static sparks'),
        ('sour', 'a yellow lemon sour sweet in a twist wrapper'),
        ('popper', 'a party popper bursting with confetti'),
        ('fangs', 'a pair of white plastic vampire fangs with pink gums'),
        ('cookie', 'a big round chocolate chip cookie'),
        ('tea', 'a small cup of green tea with a little steam'),
        ('shoes', 'one zoomy red sneaker with little white wings'),
    ],
    'items2': [
        ('collar', 'a pink pet collar with little silver spikes'),
        ('locket', 'a pink heart-shaped locket on a gold chain'),
        ('bubble', 'a shiny rainbow soap bubble'),
        ('bee', 'a cute fuzzy round bumble bee'),
        ('baby', 'a tiny tan baby bunny plush toy with floppy ears'),
        ('crown', 'a golden crown with pink gems'),
        ('shades', 'a pair of cool black sunglasses'),
        ('wizard', 'a purple wizard hat with yellow stars'),
        ('daisy', 'a white daisy flower with a yellow spiral centre'),
        ('heavy', 'a heavy iron dumbbell'),
        ('feather', 'a soft white and pink feather'),
        ('bell', 'a shiny golden bell with a red bow'),
        ('clover', 'a green four-leaf clover'),
        ('jar', 'a jar of honey with honey dripping down the side'),
        ('cloud', 'a small fluffy grey storm cloud with a yellow lightning bolt'),
        ('mirror', 'a pink hand mirror with a sparkle on the glass'),
    ],
    'winter': [
        ('snowflake', 'a big sparkly pale blue snowflake'),
        ('boss-moss', 'the head of the goblin in the first reference image: sage green, long pointy ears, mossy green tufts on top, big knobbly nose, a toothy grin with two tusks'),
        ('boss-snow', 'the head of the white bat in the second reference image: round and fluffy white, big pointed ears with pink insides, tiny pink nose, two little fangs'),
        ('boss-dogs', 'the heads of the two puppy dogs in the last two reference images side by side, cheek to cheek: the brown one in his blue bobble hat and the black one in his red bobble hat'),
        ('snowman', 'a cute little snowman with a carrot nose and a red scarf'),
        ('mitten', 'a red knitted mitten with a white snowflake pattern'),
        ('icicle', 'a shiny pale blue icicle'),
        ('fir', 'a small snowy fir tree wrapped in coloured fairy lights'),
        ('iceblock', 'a cracked block of clear pale blue ice'),
        ('cocoa', 'a mug of hot chocolate with marshmallows and a little steam'),
        ('globe', 'a snow globe with a tiny green frog inside'),
        ('skate', 'one white ice skate with a silver blade and pink laces'),
        ('bobble', 'a fluffy knitted blue bobble hat with a big pompom'),
        ('candycane', 'a red and white striped candy cane'),
        ('present', 'a wrapped present box, pink paper with a gold ribbon bow'),
        ('sledge', 'a little wooden sledge with red runners'),
    ],
    'bossitems': [   # one item for beating each boss for the first time, and the carrot money
        ('tie', 'a bright red necktie with a little gold tie clip'),
        ('shadow', 'the head of the bunny from the reference image, but evil: all inky black, glowing red eyes, a sly little grin'),
        ('hanky', 'a lilac and mint green tie-dye handkerchief disappearing in a little puff of smoke'),
        ('espresso', 'a tiny espresso cup on a saucer, steaming, with a yellow lightning bolt on the cup'),
        ('cracker', 'a red and green Christmas cracker with gold ends, popping with a little bang of sparkles'),
        ('kiss', 'a pair of pink puckered lips with a little pink heart'),
        ('tiedye', 'a pink, purple and yellow swirly tie-dye T-shirt'),
        ('tongue', 'a teal frog mouth with a long curly pink sticky tongue'),
        ('tail', 'a shiny teal and turquoise mermaid tail with a pink fin'),
        ('rainbow', 'a bright rainbow arc with a little white cloud at each end'),
        ('glitterbomb', 'a round cartoon bomb with swirly rainbow stripes and a sparkly lit fuse, glitter puffing out'),
        ('ginger', 'a gingerbread bunny biscuit with white icing and red and white peppermint sweets for buttons'),
        ('sack', 'a lumpy mossy brown sack tied with string, full of orange carrots poking out the top'),
        ('frost', 'a fluffy white bat wing made of frost, with pale blue ice crystals'),
        ('puppy', 'a tiny round brown puppy in a little blue bobble hat, sitting, tongue out, a red ball by its paws'),
        ('carrots', 'a bunch of three cute little orange carrots tied together with a pink ribbon'),
    ],
    'rabbits': [
        ('cage', 'the white bunny from the reference image sitting inside a round dark plum-coloured iron birdcage with a little gold padlock'),
        ('bunny', 'the face of the white bunny from the reference image: just its round head and two tall upright ears with pink insides, happy'),
        ('balloons', 'a bunch of three shiny balloons, pink, yellow and sky blue, with curly strings tied together'),
        ('lop-face', 'the face of the white lop-eared bunny from the reference image: round head with long floppy ears hanging down'),
        ('bunny-brown', 'the same upright-eared bunny face, but chocolate brown fur'),
        ('bunny-grey', 'the same upright-eared bunny face, but soft grey fur'),
        ('bunny-black', 'the same upright-eared bunny face, but black fur'),
        ('bunny-ginger', 'the same lop-eared bunny face, but ginger orange fur'),
        ('hutch', 'a little wooden rabbit hutch with a heart-shaped window and a red roof'),
        ('burrow', 'a grassy mound with a round dark rabbit burrow hole in the front'),
        ('carrotcake', 'a slice of carrot cake with thick cream icing and a tiny icing carrot on top'),
        ('rosette', 'a pink prize rosette ribbon with a white bunny silhouette in the middle'),
        ('cage-open', 'an empty round dark plum-coloured iron birdcage with its little door swung wide open'),
        ('gauntlet', 'three cross little green frog heads in a row, angry eyebrows'),
        ('pawprint', 'a soft pink rabbit paw print'),
        ('flowercrown', 'a little crown made of white daisies and pink flowers'),
    ],
    'ship': [
        ('boomerang', 'a chunky wooden toy boomerang painted pink with a yellow stripe'),
        ('windup', 'a shiny golden wind-up key, the kind that winds up a clockwork toy'),
        ('hammer', 'a squeaky toy hammer with a big red and yellow plastic head'),
        ('kite', 'a diamond kite in pink and sky-blue patches with a curly string tail and little bows'),
        ('marbles', 'a little drawstring bag spilling out four shiny coloured glass marbles'),
        ('pinwheel', 'a paper pinwheel on a stick, four curled petals in pink, yellow, blue and green'),
        ('soldier', 'a little wooden toy soldier with a red jacket and a tall black hat'),
        ('juice', 'a tall glass of orange carrot juice with a bendy straw and a little carrot on the rim'),
        ('fizzy', 'a glass bottle of pink fizzy pop with bubbles rising and a swirly straw'),
        ('lemonade', 'a glass of yellow lemonade with a lemon slice on the rim and a green four-leaf clover floating in it'),
        ('smoothie', 'a tall purple berry smoothie with whipped cream and a strawberry on top'),
        ('compass', 'a round golden compass with a pink needle'),
        ('goldcarrot', 'a shiny solid gold carrot with a little sparkle'),
        ('noticeboard', 'a little wooden notice board on two legs with three paper notes pinned to it'),
        ('blueprint', 'a rolled-up blue blueprint scroll tied with a pink ribbon'),
        ('sprout', 'a little mound of brown soil with three leafy carrot tops poking up'),
    ],
    'shop': [
        ('piggybank', 'a pink piggy bank with a gold coin going into the slot on its back'),
        ('purse', 'a little pink coin purse with a gold clasp, a gold coin peeking out'),
        ('horseshoe', 'a shiny golden lucky horseshoe with a little sparkle'),
        ('coins', 'a small stack of three shiny gold coins, a bunny face stamped on the top one'),
        ('pip', 'the head of the frog from the reference image, but lilac purple all over, smiling kindly, with a little gold bow tie under its chin'),
        ('stall', 'a little market stall with a purple and white striped awning over a wooden counter'),
        ('tag', 'a paper price tag on a loop of string, with a gold coin drawn on it'),
        ('rabbitbox', 'a cardboard carry box with air holes, a white bunny\'s face and tall ears peeking out of the top'),
        ('hearts', 'two puffy red heart cushions tied together with a pink ribbon'),
        ('coinbag', 'a little brown sack bulging with gold coins, tied with string'),
        ('coinjar', 'a glass jar full of shiny gold coins with a pink lid'),
        ('receipt', 'a long curly paper shop receipt'),
        ('scales', 'a little golden weighing scale with two pans'),
        ('parcel', 'a parcel wrapped in brown paper and tied with string'),
        ('lantern', 'a round paper lantern, purple with gold stripes'),
        ('tophat', 'a small purple top hat with a gold band'),
    ],
    'jungle': [   # chapter 3: the bosses' faces, their items, and the jungle
        ('boss-aurora', 'the head of the monkey in the first reference image, but with dark chocolate brown fur (the cream face and ears stay cream), a confident cheeky smile'),
        ('boss-speshul', 'the head of the monkey in the first reference image, bright lime green fur, a goofy lopsided grin with the tongue poking out, one eye winking'),
        ('boss-cornelius', 'the head of the orange orangutan in the second reference image, with a round gold monocle over one eye'),
        ('boss-rosita', 'the head of the stuffed rose in the third reference image: red rose petals round a brown smiling face with heart-shine eyes, green leaf collar'),
        ('coconut', 'a hairy brown coconut, cracked open showing the white inside'),
        ('banana', 'a yellow banana peel lying open, the slippery kind'),
        ('monocle', 'a round gold monocle on a little gold chain, with a shine on the glass'),
        ('thorns', 'a red rose on a green stem covered in sharp little thorns'),
        ('palm', 'a little palm tree with a curved trunk and two coconuts'),
        ('vine', 'a hanging green jungle vine with heart-shaped leaves'),
        ('hibiscus', 'a big pink hibiscus flower with a long yellow middle'),
        ('bananas', 'a bunch of three ripe yellow bananas'),
        ('bongo', 'a pair of little bongo drums tied together'),
        ('pineapple', 'a chunky pineapple with a spiky green top'),
        ('monkey', 'a cute round brown plush monkey head with a cream face, smiling'),
        ('leaf', 'a big green monstera jungle leaf with holes in it'),
    ],
    'graveyard': [   # chapter 4: the bosses' faces, their items, and the graveyard
        ('boss-skelefrog', 'the head of the skeleton frog in the first reference image: bone-white frog skull, big glossy eyes in dark sockets, toothy grin'),
        ('boss-loveghost', 'the head and top of the pink ghost in the second reference image, kindly smiling eyes and rosy cheeks'),
        ('boss-gengar', 'the ghost in the third reference image but soft lavender purple all over, with its huge toothy grin'),
        ('boss-zombiggle', 'the head of the stuffed frog in the fourth reference image turned into a cute zombie: grey-green skin, a stitched scar across the forehead, one eye bandaged, a goofy open mouth'),
        ('zhand', 'a green cartoon zombie hand reaching up out of a little mound of brown earth'),
        ('skelkey', 'an old-fashioned bone-white skeleton key with a little skull on its handle'),
        ('ghosthug', 'a little pink ghost hugging a red heart'),
        ('grin', 'a big wide purple mischievous grin with little white teeth, like a mask'),
        ('tombstone', 'a grey rounded gravestone with a crack, a tuft of grass at the bottom'),
        ('bone', 'a white cartoon bone'),
        ('ghost', 'a cute little white ghost with a wavy hem, smiling'),
        ('candle', 'a white melting candle with a warm orange flame'),
        ('coffin', 'a little wooden coffin with a cross on the lid'),
        ('moon', 'a yellow crescent moon with a little bat flying past'),
        ('pumpkin', 'a smiling orange jack-o-lantern pumpkin'),
        ('wincup', 'a big shiny gold winner\'s trophy cup with an orange carrot on top and a red ribbon'),
    ],
    'lab': [   # Willow's Lab: Willow, her love pills, and the Pill Bottle item
        ('willow', 'the face of the grey rabbit from the reference image: her round head, two tall upright ears with pink insides, rosy cheeks, a kind smile, and the white collar of her lab coat'),
        ('lab', 'a round-bottomed glass flask of bubbling pink potion with little pink hearts floating up out of it'),
        ('pill-pink', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny pink, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pill-blue', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny blue, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pill-yellow', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny yellow, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pill-green', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny green, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pill-purple', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny purple, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pill-orange', 'a cute little capsule pill lying sideways, the left half shiny white and the right half shiny orange, with a happy face across the middle: two little red heart-shaped eyes and a big smile'),
        ('pillbottle', 'a little round pink pill bottle with a white lid and a white heart label, one love pill with heart eyes peeking out of the top'),
        ('brokenheart', 'a puffy pink heart cushion cracked in two with a zigzag split down the middle, a little sad'),
        ('testtubes', 'a little wooden rack of three glass test tubes filled with pink, blue and yellow potions'),
        ('clipboard', 'a clipboard with a sheet of paper showing a pink heart and a little line chart going up'),
        ('microscope', 'a cute chunky white and pink toy microscope'),
        ('beaker', 'a glass beaker of fizzy blue potion with bubbles'),
        ('stethoscope', 'a pink stethoscope curled round in a loop with a silver heart-shaped chest piece'),
        ('lovepotion', 'a little heart-shaped glass bottle of pink potion with a cork and a ribbon'),
    ],
    'final': [   # Jiggle Jaggle (the final boss), his item, and the ship's zoom buttons
        ('boss-jiggle', 'the face of the boss frog from the reference image, but plain bright spring green all over with no clothes, huge and round and grumpy, with a tiny gold crown perched on top'),
        ('jelly', 'a wobbly bright green jelly on a little plate, with a cute frog face, shaking'),
        ('zoomin', 'a round pink magnifying glass with a white plus sign in the lens'),
        ('zoomout', 'a round pink magnifying glass with a white minus sign in the lens'),
        ('throne', 'a big golden throne made of a giant lily pad with a crown on top'),
        ('torch', 'a wooden torch with a bright orange flame'),
        ('bigcrown', 'a big shiny golden crown with pink and green jewels'),
        ('frogking', 'a round green plush frog wearing a red royal cape and a gold crown, smiling proudly'),
        ('tadpole', 'a cute dark green tadpole with a wiggly tail and big eyes'),
        ('lilyring', 'a ring of green lily pads with pink flowers'),
        ('camera', 'a cute pink toy camera with a big lens'),
        ('eye', 'a big friendly cartoon eye with long lashes'),
        ('binoculars', 'a pair of pink toy binoculars'),
        ('medal', 'a gold medal with a frog face on it and a red ribbon'),
        ('fireworks', 'colourful fireworks bursting in pink, gold and blue'),
        ('confetti', 'a party popper bursting with confetti'),
    ],
    'upgrades': [   # the ship's upgraded buildings: new drinks, trinkets and toys
        ('milkshake', 'a tall strawberry milkshake in a glass with whipped cream, a cherry and a striped straw'),
        ('icedtea', 'a glass of iced tea with ice cubes, a lemon slice and a mint leaf'),
        ('slushie', 'a rainbow slushie in a cup with a dome lid and a bendy straw, stripes of every colour'),
        ('goldjuice', 'a sparkling glass of golden juice with a little gold carrot on the rim'),
        ('teddy', 'a soft brown teddy bear with a pink heart on its tummy'),
        ('whistle', 'a little pink whistle shaped like a rabbit head, on a cord'),
        ('doorbell', 'a shiny gold shop counter bell with a little pink bow'),
        ('luckycat', 'a white lucky cat waving one paw, holding a gold coin'),
        ('sunhat', 'a big straw sun hat with a pink ribbon and a daisy'),
        ('rabbitfoot', 'a fluffy white lucky rabbit foot charm on a gold chain'),
        ('waterpistol', 'a bright turquoise toy water pistol squirting a splash of water'),
        ('toydrum', 'a toy drum with red and white sides, gold trim and two drumsticks'),
        ('bubblewand', 'a pink bubble wand with shiny rainbow bubbles floating off it'),
        ('jackbox', 'a jack-in-the-box: a striped box with a crank and a grinning clown frog on a spring popping out'),
        ('spintop', 'a colourful striped spinning top, spinning with motion lines'),
        ('paperplane', 'a folded paper aeroplane with pink stripes, gliding'),
    ],
    'pickups': [
        ('key', 'a chunky golden key with a heart-shaped bow, lying diagonally'),
        ('padlock', 'a chunky golden padlock with a heart-shaped keyhole, shackle closed'),
        ('chest-open', 'a small golden treasure chest with the lid open, a carrot and a red heart popping out'),
        ('keys', 'two golden keys with heart-shaped bows on a little pink ring'),
        ('chest-wood', 'a small plain wooden treasure chest with iron bands, lid closed'),
        ('goldheart', 'a puffy shiny golden heart cushion'),
        ('blueheart', 'a puffy pale blue heart cushion with a little sparkle'),
        ('bomb', 'a round cartoon black bomb with a lit fuse and a pink bow'),
        ('coin', 'a shiny gold coin with a bunny face stamped on it'),
        ('dice', 'a white six-sided dice with pink spots, tumbling'),
        ('map', 'a little rolled-out treasure map with a red cross'),
        ('pill', 'a two-tone capsule pill, half pink and half white'),
        ('card', 'a playing card with a big red heart on it'),
        ('battery', 'a chunky green battery with a lightning bolt on it'),
        ('magnet', 'a red horseshoe magnet with silver tips'),
        ('shopbell', 'a little golden shop counter bell'),
    ],
    'ui': [
        ('glass', 'a sword made of clear blue glass crystal'),
        ('cake', 'a slice of pink birthday cake with one candle'),
        ('rae-full', "the face of the tan plush bunny from the reference image: just her round head and long floppy ears with pink insides, happy smile, rosy cheeks"),
        ('rae-half', "the same bunny face again, but only the left half is coloured in; the right half is plain pale grey"),
        ('rae-empty', "the same bunny face again, all plain pale grey and flat, eyes closed, like an empty slot"),
        ('sparkle', 'a big rainbow sparkle star with two little sparkles'),
        ('boss', 'a cross round green plush frog head with a tiny gold crown, angry eyebrows'),
        ('chest', 'a small golden treasure chest, lid closed'),
        ('heart', 'a puffy red heart cushion'),
        ('lily', 'a green lily pad with a pink water lily flower'),
        ('bag', 'a little brown satchel bag with a buckle'),
        ('sword', 'a silver sword with a pink handle, pointing up'),
        ('frog', 'a cute round green plush frog head, smiling'),
        ('hole', 'a dark round hole in the ground with a little wooden ladder poking out'),
        ('trophy', 'a golden trophy cup'),
        ('skull', 'a cute cartoon frog skull, white bone, a bit spooky but friendly'),
    ],
}


SHEET_REFS = {'winter': ['moss', 'snow', 'mucky', 'crusty'], 'bossitems': ['rae'], 'rabbits': ['bunny', 'lop'], 'shop': ['boss'], 'jungle': ['monkey', 'cornelius', 'rosita'], 'graveyard': ['skelefrog', 'loveghost', 'gengar', 'boss'], 'lab': ['willow'], 'final': ['boss']}   # concept images that icons on a sheet are drawn from


def gen_image(prompt, size, refs=(), background='opaque'):
    auth = {'Authorization': 'Bearer ' + openai_key()}
    fields = {'model': 'gpt-image-2', 'prompt': prompt, 'size': size, 'quality': 'high', 'background': background, 'output_format': 'png'}
    if refs:
        body, ctype = multipart(fields, [('image[]', r) for r in refs])
        res = http('https://api.openai.com/v1/images/edits', body, {**auth, 'Content-Type': ctype})
    else:
        res = http('https://api.openai.com/v1/images/generations', json.dumps(fields).encode(), {**auth, 'Content-Type': 'application/json'})
    return base64.b64decode(json.loads(res)['data'][0]['b64_json'])


def icons(names):
    style = block('## Icon block')
    os.makedirs(os.path.join(HERE, 'sheets'), exist_ok=True)
    for name in names or list(ICON_SHEETS):
        items = ICON_SHEETS[name]
        prompt = style + '\n\nThe 16 icons, in order:\n' + '\n'.join(f'{i + 1}. {d}.' for i, (_, d) in enumerate(items))
        refs = [os.path.join(HERE, 'concepts', 'rae.png')] if any(k.startswith('rae') for k, _ in items) else []
        refs += [os.path.join(HERE, 'concepts', n + '.png') for n in SHEET_REFS.get(name, [])]
        path = os.path.join(HERE, 'sheets', name + '.png')
        open(path, 'wb').write(gen_image(prompt, '1024x1024', refs))
        keyed(path, 4)
        print(path, flush=True)
        cut(name)


def save_small(im, path):
    """A PNG in 256 colours: a quarter of the size, looks the same at icon size (phones, download)."""
    from PIL import Image
    im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(path, optimize=True)


def blobs(mask):
    """Connected areas of a boolean array (4-neighbours): (labels, count)."""
    import numpy as np
    from collections import deque
    H, W = mask.shape; lab = np.zeros((H, W), np.int32); n = 0
    for y0, x0 in zip(*np.nonzero(mask)):
        if lab[y0, x0]: continue
        n += 1; lab[y0, x0] = n; q = deque([(y0, x0)])
        while q:
            y, x = q.popleft()
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
    return lab, n


PINCH = 9   # keyed(): the fill from the edge cannot pass a gap narrower than this


def keyed(path, cells=1):
    """gpt-image-2 cannot draw on a transparent background, so the art is drawn on plain white and the
    white is made see-through: the white that touches the edge of the picture (or of a grid cell), and
    white gaps inside a drawing (a collar, a handle, between two blades) that the brown outline goes round.
    The fill from the edge cannot squeeze through gaps under PINCH pixels wide, so it does not leak through
    a tiny break in the outline into a white sole, cuff or wing. Shines (on metal or colour, not ringed
    by outline) and eye glints (ringed by pure black, not the brown outline) stay. Only the colours are read, so it can be run again on a sheet it already keyed."""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter, ImageChops
    im = Image.open(path).convert('RGBA')
    W, H = im.size
    rgb8 = im.convert('RGB')
    r, g, b = rgb8.split()
    m = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v > 226 else 0)
    core = m.filter(ImageFilter.MinFilter(PINCH))                      # white with the narrow necks pinched shut
    for k in range(cells + 1):
        x = min(W - 1, max(2, k * W // cells)); y = min(H - 1, max(2, k * H // cells))
        x = min(x, W - 3); y = min(y, H - 3)
        for t in range(2, max(W, H) - 2, 3):
            for s in ((x, min(t, H - 3)), (min(t, W - 3), y)):
                if core.getpixel(s) == 255: ImageDraw.floodfill(core, s, 128)
    seed = Image.fromarray(((np.asarray(core) == 128) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(PINCH + 2))
    white = np.asarray(m) == 255
    bg = (np.asarray(seed) > 0) & white
    rgb = np.asarray(rgb8).astype(int); L = rgb.mean(2)
    rest = white & ~bg
    lab, n = blobs(rest)
    for k in range(1, n + 1):
        sel = lab == k
        if sel.sum() < 15: continue
        mu = rgb[sel].mean(0)
        if mu.min() < 248 or mu.max() - mu.min() > 3: continue        # not plain background white
        ring = np.asarray(Image.fromarray((sel * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
        ring &= ~white
        if not ring.any() or (L[ring] < 120).mean() <= 0.4: continue   # a shine on metal or colour, not a gap
        if (rgb[ring].max(1) - rgb[ring].min(1)).mean() < 12: continue  # ringed by pure black: an eye glint
        bg |= sel                                                      # a gap the brown outline goes round
    cut = Image.fromarray((bg * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    a = ImageChops.invert(cut).filter(ImageFilter.GaussianBlur(0.6))
    im.putalpha(a)
    im.save(path)


def cut(name, size=128):
    """Cut a sheet into its 16 icons. Each icon is every separate drawn shape whose middle is in its
    cell (so a bit of the icon below poking into the cell is left out, and a sparkle off to one side
    is kept), trimmed and padded square."""
    import numpy as np
    from PIL import Image
    im = Image.open(os.path.join(HERE, 'sheets', name + '.png')).convert('RGBA')
    W, H = im.size
    A = np.asarray(im)
    lab, n = blobs(A[..., 3] > 24)
    cell = {}
    for k, (ys, xs) in enumerate((np.nonzero(lab == k) for k in range(1, n + 1)), 1):
        if len(ys) < 30: continue                                         # specks
        c = int(ys.mean() * 4 // H) * 4 + int(xs.mean() * 4 // W)
        cell.setdefault(c, []).append(k)
    out = os.path.join(ROOT, 'ui')
    os.makedirs(out, exist_ok=True)
    boxes = {k: (lambda ys, xs: (ys.min(), ys.max(), xs.min(), xs.max(), len(ys)))(*np.nonzero(lab == k)) for ks in cell.values() for k in ks}
    def stray(k, ks):   # a speck (under 60 pixels) more than 30 pixels from every proper shape in its icon
        y0, y1, x0, x1, n = boxes[k]
        if n >= 60: return False
        return all(max(Y0 - y1, y0 - Y1, X0 - x1, x0 - X1) > 30 for j in ks if j != k and boxes[j][4] >= 60 for (Y0, Y1, X0, X1, _) in [boxes[j]])
    for c, ks in cell.items(): cell[c] = [k for k in ks if not stray(k, ks)]
    for i, (key, _) in enumerate(ICON_SHEETS[name]):
        keep = np.isin(lab, cell.get(i, []))
        ys, xs = np.nonzero(keep)
        if not len(ys): print('nothing in cell', i, key); continue
        px = A.copy(); px[..., 3] = np.where(keep, px[..., 3], 0)
        c = Image.fromarray(px).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        side = max(c.size) + 8
        sq = Image.new('RGBA', (side, side)); sq.paste(c, ((side - c.width) // 2, (side - c.height) // 2))
        save_small(sq.resize((size, size), Image.LANCZOS), os.path.join(out, key + '.png'))
    print('cut', name)


# the story: cutscene pictures (wide, panned across on a phone), and the main menu's picture
STORY = {
    'home': (['rae', 'bunny', 'lop'], 'Inside a lovely cosy cottage living room on a sunny afternoon: a squashy sofa with knitted blankets, a rug, potted plants, a window looking out over a garden and a pond. Rae and five other plush rabbits of different soft colours play happily on the rug and sofa while a grown-up\'s hands gently stroke one of them. Peaceful, warm, golden light'),
    'frogs': (['rae', 'grunt'], 'The same cosy living room. Three round green plush frogs have arrived and sit on the sofa being cuddled and fussed over by two grown-ups (seen from the chest down, arms full of frogs, offering them treats). In the foreground Rae sits alone on the rug, ears drooping, looking up at them sadly'),
    'party': (['bunny', 'lop', 'grunt'], 'Evening at a big garden pond. On a little island in the middle of the pond there is a huge party: string lights, lanterns, a cake, balloons, frogs dancing with the other plush rabbits, who have all gone over to join them, crossing on lily pads. On the near shore, small and alone, Rae watches from behind a reed'),
    'war': (['rae'], 'Rae standing on top of a kitchen table at night, fist raised high, a fierce, determined little frown on her cute face, a pencil-drawn map of the pond and the frog island spread out under her feet with big red crosses on it. Dramatic but cute, warm lamp light'),
    'sword': (['rae'], 'A cosy kitchen at night. Rae, standing on the counter, hauls a huge shiny silver sword (much bigger than her) out of an open kitchen drawer full of spoons and whisks, with a sparkle of light running along the blade, eyes wide with delight'),
    'basket': (['rae'], 'A cosy bedroom at night, moonlight through the window. On a bedside table next to a lamp sits a big basket woven in the shape of a carrot, orange with a tuft of green leaves at the back. Rae, holding her big sword, stands beside it looking at it with a clever idea, one ear raised'),
    'sail': (['rae'], 'Dawn over a wide garden pond. Rae sails across the water standing in a boat that is a big orange carrot-shaped basket with green leaves at the back and a little pink flag, holding her big silver sword high, determined. Far off in the middle of the pond: a little island covered in frogs. Lily pads, reeds, mist, golden sunrise'),
    'victory': (['rae', 'boss', 'bunny'], 'A grassy island arena in the middle of the pond, with torches and lily ponds. A giant round bright spring-green plush frog with no clothes lies flat on his back, dizzy, with little stars circling his head. Rae stands in front holding her big silver sword up in triumph, and rescued plush rabbits of many colours cheer and hop around her'),
    'sunset': (['rae'], 'A calm garden pond at sunset, very peaceful: the water glowing pink and gold, lily pads, reeds, fireflies coming out. Far away the little frog island is quiet now. In the corner, small, Rae sits on a lily pad with her sword beside her, looking out over the water'),
    'deep': ([], 'Deep under the water of a pond at dusk, murky green-blue gloom, weeds and roots, shafts of fading light from the surface far above, where a small carrot-shaped boat floats as a dark silhouette. In the darkness below, something enormous lurks: just two huge glowing yellow eyes and the faint outline of a gigantic shape. Ominous and mysterious but still storybook-cute, not gory'),
    'celebrate': (['rae', 'bunny', 'lop'], 'A big happy party on the deck of a carrot-shaped ship on the pond on a sunny day: bunting, balloons, confetti, glasses of carrot juice, a cake. Rae in the middle with her sword raised, surrounded by many cheering plush rabbits of all colours dancing. Joyful'),
    'menu': (['rae', 'grunt', 'bunny'], 'The main title picture. A wide garden pond on a bright summer day: in the foreground on the near bank, Rae stands heroically with her big silver sword resting on her shoulder, next to a carrot-shaped boat pulled up on the bank. Across the water, a little island crowded with mischievous round green plush frogs having a party, and some plush rabbits among them. Lily pads, reeds, dragonflies, a cosy cottage in the far background. Leave calm open sky across the top third for the title'),
}


TALL = ('A tall portrait picture (for a phone held upright): compose the scene vertically, with the main '
        'characters and action in the upper two thirds, and the bottom third calm and simple (floor, grass or water) '
        'because words will be written over it. Ignore any instruction above about a wide picture.')
TALL_MENU = ('A tall portrait picture (for a phone held upright): keep the top fifth as calm open sky for the title, '
             'the main scene (the island party, Rae and her boat) in the middle, and the bottom third calm water and '
             'bank, because buttons go over it. Ignore any instruction above about a wide picture.')


def story(names, tall=False):
    """The story pages: wide (ui/story/<scene>.webp), or with tall=True tall ones for phones held upright (<scene>-tall.webp)."""
    from PIL import Image
    import io
    style = block('## Story illustration block')
    out = os.path.join(ROOT, 'ui', 'story'); os.makedirs(out, exist_ok=True)
    os.makedirs(os.path.join(HERE, 'story'), exist_ok=True)
    for name in names or list(STORY):
        refs, desc = STORY[name]
        prompt = style + '\n\nThe scene: ' + desc + '.' + ('\n\n' + (TALL_MENU if name == 'menu' else TALL) if tall else '')
        data = gen_image(prompt, '1024x1536' if tall else '1536x1024', [os.path.join(HERE, 'concepts', r + '.png') for r in refs])
        key = name + ('-tall' if tall else '')
        im = Image.open(io.BytesIO(data)).convert('RGB')
        im.save(os.path.join(HERE, 'story', key + '.jpg'), quality=92)   # (the painting, kept small)
        im.save(os.path.join(out, key + '.webp'), quality=80, method=6)
        print('story', key, flush=True)


def story_logo():
    from PIL import Image
    data = gen_image(block('## Story title logo'), '1536x1024', [os.path.join(HERE, 'concepts', 'rae.png'), os.path.join(HERE, 'concepts', 'grunt.png')])
    path = os.path.join(HERE, 'sheets', 'logo2.png')
    open(path, 'wb').write(data)
    keyed(path)
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((900, 900), Image.LANCZOS)
    im.save(os.path.join(ROOT, 'ui', 'title.webp'), quality=90, method=6)
    print('logo', im.size)


def app_icon():
    """The Home Screen icon: one square painting cut to every size the phones ask for."""
    from PIL import Image
    data = gen_image(block('## App icon'), '1024x1024', [os.path.join(HERE, 'concepts', 'rae.png')])
    path = os.path.join(HERE, 'sheets', 'appicon.png')
    open(path, 'wb').write(data)
    im = Image.open(path).convert('RGB')
    for name, size in (('icon-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180), ('favicon.png', 48)):
        im.resize((size, size), Image.LANCZOS).save(os.path.join(ROOT, 'ui', 'app', name), optimize=True)
    print('app icon made')


def logo():
    from PIL import Image
    import io
    data = gen_image(block('## Title logo'), '1536x1024', [os.path.join(HERE, 'concepts', 'rae.png')])
    os.makedirs(os.path.join(HERE, 'sheets'), exist_ok=True)
    path = os.path.join(HERE, 'sheets', 'logo.png')
    open(path, 'wb').write(data)
    keyed(path)
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im.thumbnail((900, 900), Image.LANCZOS)
    im.save(os.path.join(ROOT, 'ui', 'logo.webp'), quality=90, method=6)   # big and smooth: full colour
    print('logo', im.size)


if __name__ == '__main__':
    cmd, *args = sys.argv[1:]
    if cmd == 'icons': icons(args)
    elif cmd == 'recut':   # key and cut the sheets again without drawing them again
        for n in args or list(ICON_SHEETS): keyed(os.path.join(HERE, 'sheets', n + '.png'), 4); cut(n)
    elif cmd == 'logo': logo()
    elif cmd == 'storylogo': story_logo()
    elif cmd == 'appicon': os.makedirs(os.path.join(ROOT, 'ui', 'app'), exist_ok=True); app_icon()
    elif cmd == 'story': story(args)
    elif cmd == 'storytall': story(args, tall=True)
    else: {'concept': concept, 'model': model, 'texture': texture, 'remesh': remesh}[cmd](*args)
