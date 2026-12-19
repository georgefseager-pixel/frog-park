#!/usr/bin/env python3
"""Makes the sword game's art from the prompts in STYLE.md.

  python3 make_art.py concept rae|grunt|brute|boss [variant]   concept image  -> concepts/<name>[-variant].png
  python3 make_art.py model rae|grunt|brute [concept.png] 3D model       -> ../models/<name>.glb
  python3 make_art.py remesh rae|grunt|brute              fewer triangles + smaller textures (run after model)
  python3 make_art.py texture flesh                       flesh texture  -> ../textures/flesh.jpg

Needs the OpenAI and Meshy services (their keys are added by the network proxy here; elsewhere set
OPENAI_API_KEY and MESHY_API_KEY).
"""
import base64, json, os, re, sys, time, urllib.request, uuid

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REF = os.path.join(HERE, 'reference')
SUBJECTS = {'boss': 'Boss frog (the base for every boss)', 'rae': 'Rae (the hero)', 'grunt': 'Frog grunt (the common enemy)', 'brute': 'Frog brute (the big enemy, also used for bosses)', 'flesh': 'Flesh texture (what you see inside a frog cut in half)'}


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
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=600) as r:
        return r.read()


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
    style, subject = block('## Style block'), block('### ' + SUBJECTS[name])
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
    if name in ('rae', 'boss'): body['pose_mode'] = 'a-pose'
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
    print(out)


POLYCOUNT = {'boss': 9000, 'rae': 12000, 'grunt': 5000, 'brute': 6000}   # what the game uses: lots of frogs on a phone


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


if __name__ == '__main__':
    cmd, name, *rest = sys.argv[1:]
    {'concept': concept, 'model': model, 'texture': texture, 'remesh': remesh}[cmd](name, *rest)
