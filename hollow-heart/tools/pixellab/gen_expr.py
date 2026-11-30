"""Generate expressions for a character from its approved master, retrying on gate failure.
   python3 tools/pixellab/gen_expr.py <char> <expr> [<expr> ...] [--seeds 2] [--max 4]
Each expression: edit-image-pixen from the master (never chained), gates via post.py, first pass approved."""
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
import pl, post
from concurrent.futures import ThreadPoolExecutor
ROOT = post.ROOT
argv = sys.argv[1:]
args = [a for i, a in enumerate(argv) if not a.startswith('--') and not (i > 0 and argv[i - 1].startswith('--'))]
opt = lambda k, d: int(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
char, exprs = args[0], args[1:]
SEEDS, MAX = opt('--seeds', 2), opt('--max', 4)
b = post.BIBLE; c = b['characters'][char]; g = b['global']
BASE = sys.argv[sys.argv.index('--base') + 1] if '--base' in sys.argv else os.path.join(ROOT, 'art', 'approved', char, 'master.png')
OUTNAME = sys.argv[sys.argv.index('--as') + 1] if '--as' in sys.argv else None
master = pl.b64img(BASE)
raw = os.path.join(ROOT, 'art', 'raw', char); os.makedirs(raw, exist_ok=True)
def prompt(e):
    p = g['edit_template'].format(expression=c['expressions'][e], outfit_short=c.get('outfit_short', ''), eyes_clause=g['frog_eyes_clause'] if c.get('eyes_clause') else '')
    assert len(p) <= 500, f'{e}: prompt {len(p)} chars'
    return p
def attempt(e, seed):
    tag = f'{e}_s{seed}'
    try: paths, _ = pl.call('/edit-image-pixen', dict(image=master, description=prompt(e), seed=seed), tag, raw)
    except Exception as ex: return e, seed, None, str(ex)[:200]
    return e, seed, paths[0], None
results = {}
for e in exprs: prompt(e)
pending = {e: 0 for e in exprs}
while pending:
    jobs = [(e, 100 + pending[e] + k) for e in pending for k in range(SEEDS)]
    with ThreadPoolExecutor(6) as ex: outs = list(ex.map(lambda j: attempt(*j), jobs))
    for e in list(pending):
        cands = [o for o in outs if o[0] == e and o[2]]
        done = False
        for _, seed, path, _ in cands:
            W, H = c['canvas']
            a = post.fit_canvas(post.clean_alpha(post.load(path)), W, H)
            pal = post.np.vstack([post.np.array(json.load(open(post.master_paths(char)[1])), post.np.int32), post.EXTRAS])
            ok, res = post.gates(a, char, post.load(post.master_paths(char)[0]), pal, e)
            print(f'  {e} seed {seed}: {"PASS" if ok else "fail"} {res}')
            if ok and not done:
                post.approve(char, OUTNAME or e, path); results[e] = path; done = True
        pending[e] += SEEDS
        if done or pending[e] >= MAX: 
            if not done: print(f'!! {e}: no candidate passed after {MAX} attempts')
            del pending[e]
print('approved:', json.dumps(results, indent=0))
print('balance', pl.balance()['credits'])
