"""Minimal PixelLab v2 client: call endpoint, poll background jobs, save images, log spend."""
import json, time, base64, urllib.request, urllib.error, os, sys, io, datetime
BASE = "https://api.pixellab.ai/v2"
LEDGER = os.environ.get("PL_LEDGER", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "art", "ledger.csv"))

def _req(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(BASE + path, data=data, method=method,
                               headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=300) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read()[:800]!r}")

def b64img(path_or_pil):
    from PIL import Image
    im = path_or_pil if not isinstance(path_or_pil, str) else Image.open(path_or_pil)
    buf = io.BytesIO(); im.save(buf, "PNG")
    return {"type": "base64", "base64": base64.b64encode(buf.getvalue()).decode(), "format": "png"}

def balance():
    return _req("GET", "/balance")

def call(endpoint, payload, tag, outdir="."):
    t0 = time.time()
    for attempt in range(8):
        try:
            res = _req("POST", endpoint, payload); break
        except RuntimeError as e:
            if str(e).startswith("429") and attempt < 7: time.sleep(10 + 5 * attempt); continue
            raise
    job = res.get("background_job_id")
    if job:
        while True:
            time.sleep(5)
            st = _req("GET", f"/background-jobs/{job}")
            if st.get("status") == "completed":
                res = st.get("last_response") or st; break
            if st.get("status") in ("failed", "cancelled"):
                raise RuntimeError(f"job {job} {st.get('status')}: {json.dumps(st)[:600]}")
    imgs = []
    if isinstance(res.get("image"), dict): imgs = [res["image"]]
    elif isinstance(res.get("images"), list): imgs = res["images"]
    paths = []
    for i, im in enumerate(imgs):
        b = im.get("base64") if isinstance(im, dict) else None
        if not b: continue
        p = os.path.join(outdir, f"{tag}{'' if len(imgs)==1 else '_'+str(i)}.png")
        open(p, "wb").write(base64.b64decode(b)); paths.append(p)
    usage = res.get("usage") or {}
    with open(LEDGER, "a") as f:
        f.write(f"{datetime.datetime.utcnow().isoformat()},{endpoint},{tag},{usage.get('usd','')},{usage.get('generations','')},{round(time.time()-t0)}s\n")
    return paths, res
