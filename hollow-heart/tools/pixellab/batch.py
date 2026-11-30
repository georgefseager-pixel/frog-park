"""Run a batch of PixelLab jobs in parallel. Jobs: list of (tag, endpoint, payload). Outputs go to outdir."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import pl
from concurrent.futures import ThreadPoolExecutor
def run(jobs, outdir, workers=6):
    os.makedirs(outdir, exist_ok=True)
    def one(j):
        tag, ep, payload = j
        try: paths, res = pl.call(ep, payload, tag, outdir); return tag, paths, (res.get('usage') or {}).get('usd')
        except Exception as e: return tag, None, str(e)[:300]
    with ThreadPoolExecutor(workers) as ex:
        out = list(ex.map(one, jobs))
    for r in out: print(r)
    print('balance', pl.balance()['credits'])
    return out
