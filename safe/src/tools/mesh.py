# Buys ONE 3D shape from Meshy: 5 credits, no colours, no skeleton (we do both ourselves). It never retries and won't overwrite.
# George checks the picture first.   python3 mesh.py <name> <front picture.png> <back picture.png> [faces]
# With a back picture it uses Meshy 6 Lite, which can take both and also gives back the fine shape from before it was simplified (<name>-fine.glb). `-` for the back uses T2.5, which guesses the back (Rae's hair)
# If it stops part way, `python3 mesh.py <name> --fetch <task id>` picks up what was already paid for.
import sys, json, base64, os, time, urllib.request, urllib.error
API = 'https://api.meshy.ai/openapi/v2/'; name = sys.argv[1]; out = name + '.glb'
if os.path.exists(out): sys.exit(out + ' already exists, not paying for it twice')
def call(path, body=None):
    r = urllib.request.Request(API + path, json.dumps(body).encode() if body else None, {'Content-Type': 'application/json', 'Authorization': 'Bearer dummy'})
    try: return json.load(urllib.request.urlopen(r, timeout=90))
    except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code} ' + e.read().decode()[:900])
if sys.argv[2] == '--fetch': task = sys.argv[3]
else:
    had = call('balance')['balance']; pic = lambda f: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode(); faces = int(sys.argv[4]) if len(sys.argv) > 4 else 15000
    if sys.argv[3] == '-': d = call('image-to-3d', {'image_url': pic(sys.argv[2]), 'ai_model': 'meshy-t2.5', 'should_texture': False, 'target_polycount': faces, 'target_formats': ['glb']})
    else: d = call('multi-image-to-3d', {'image_urls': [pic(sys.argv[2]), pic(sys.argv[3])], 'ai_model': 'meshy-6-lite', 'should_texture': False, 'should_remesh': True, 'topology': 'triangle', 'target_polycount': faces, 'save_pre_remeshed_model': True, 'pose_mode': 't-pose', 'target_formats': ['glb']})
    task = d.get('id') or d.get('result'); print('task', task, flush=True)
    open('meshy.tsv', 'a').write(f'{name}\t{task}\t{had}\n')
for _ in range(100):
    d = call('tasks/' + task)
    if d['status'] in ('SUCCEEDED', 'FAILED', 'CANCELED'): break
    time.sleep(4)
print(d['status'], 'credits used', d.get('consumed_credits'), json.dumps(d.get('task_error')))
if d['status'] != 'SUCCEEDED': sys.exit(1)
json.dump(d, open(name + '.json', 'w'), indent=1); U = d['output']['model_urls']; urllib.request.urlretrieve(U['glb'], out)
if U.get('pre_remeshed_glb'): urllib.request.urlretrieve(U['pre_remeshed_glb'], name + '-fine.glb')
print(out, os.path.getsize(out), 'bytes. Left:', call('balance')['balance'])
