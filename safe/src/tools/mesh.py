# Buys ONE 3D shape from Meshy: 5 credits, no colours, no skeleton (we do both ourselves). It never retries and won't overwrite.
# George checks the picture first.   python3 mesh.py <name> <front picture.png> [faces]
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
    had = call('balance')['balance']; pic = 'data:image/png;base64,' + base64.b64encode(open(sys.argv[2], 'rb').read()).decode()
    d = call('image-to-3d', {'image_url': pic, 'ai_model': 'meshy-t2.5', 'should_texture': False, 'target_polycount': int(sys.argv[3]) if len(sys.argv) > 3 else 15000, 'target_formats': ['glb']}); task = d.get('id') or d.get('result'); print('task', task, flush=True)
    open('meshy.tsv', 'a').write(f'{name}\t{task}\t{had}\n')
for _ in range(100):
    d = call('tasks/' + task)
    if d['status'] in ('SUCCEEDED', 'FAILED', 'CANCELED'): break
    time.sleep(4)
print(d['status'], 'credits used', d.get('consumed_credits'), json.dumps(d.get('task_error')))
if d['status'] != 'SUCCEEDED': sys.exit(1)
json.dump(d, open(name + '.json', 'w'), indent=1); urllib.request.urlretrieve(d['output']['model_urls']['glb'], out); print(out, os.path.getsize(out), 'bytes. Left:', call('balance')['balance'])
