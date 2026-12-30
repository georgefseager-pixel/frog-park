# Buys ONE picture. It costs real money (roughly 4 to 6 US cents), so it never retries and won't overwrite. Every call is written to costs.tsv in the folder you run it from.
# Ask George first, with the price.   python3 art.py <name> <prompt file> [reference.png ...]
import sys, json, base64, os, time, urllib.request, urllib.error
name, pf, refs = sys.argv[1], sys.argv[2], sys.argv[3:]; out = name + '.png'
if os.path.exists(out): sys.exit(out + ' already exists, not paying for it twice')
words = open(pf).read()
if not words.startswith(('WHAT THIS IS: a character standing portrait', 'WHAT THIS IS: a sheet of three', 'WHAT THIS IS: a monster standing portrait', 'WHAT THIS IS: a model sheet', 'WHAT THIS IS: one object', 'WHAT THIS IS: a sheet of two head', 'WHAT THIS IS: a sheet of nine', 'WHAT THIS IS: a sheet of twelve')) or 'coloured rim light' not in words: sys.exit(pf + ' does not start with safe/art/words/style.txt, style-two-moods.txt, style-armour.txt, style-creature.txt, style-monster.txt, style-model.txt, style-object.txt, style-two-heads.txt, style-icons.txt or style-sheet.txt, so it would come out in the wrong style. Nothing bought.')
body = {'model': 'gpt-image-2.6-sunburst', 'prompt': words, 'size': os.environ.get('SIZE', '1024x1536'), 'quality': 'high', 'n': 1, 'background': 'transparent', 'output_format': 'png'}; url = 'https://api.openai.com/v1/images/generations'
if refs: url = 'https://api.openai.com/v1/images/edits'; body['images'] = [{'image_url': 'data:image/png;base64,' + base64.b64encode(open(r, 'rb').read()).decode()} for r in refs]
t = time.time()
try: d = json.load(urllib.request.urlopen(urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json', 'Authorization': 'Bearer sk-dummy'}), timeout=400))
except urllib.error.HTTPError as e: sys.exit(f'HTTP {e.code} ' + e.read().decode()[:900])
open(out, 'wb').write(base64.b64decode(d['data'][0]['b64_json'])); u = d.get('usage', {}); i = u.get('input_tokens_details', {}); cost = (u.get('output_tokens', 0) * 30 + i.get('image_tokens', 0) * 8 + i.get('text_tokens', 0) * 5) / 1e6
open('costs.tsv', 'a').write(f'{name}\t{cost:.4f}\t{json.dumps(u)}\n'); print(out, f'{time.time()-t:.0f}s about ${cost:.3f}', json.dumps(u))
