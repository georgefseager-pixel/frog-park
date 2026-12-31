"""FLUX.2 [klein] from words to a picture, a half at a time. The ready-made pipeline keeps the reader and the painter in memory together, about 13 GB of it
   on a processor without bfloat16. This reads every description first and puts that half away, then paints, so it never needs more than about half as much.
   The steps are the ones in the diffusers library's Flux2KleinPipeline."""
import json, math, os, subprocess, sys, time, zlib
import numpy as np
LAYERS, LONG = (9, 18, 27), 512                                         # which layers of the reader the painter listens to, and how long a description can be
kept = lambda out, t: f'{out}/{zlib.crc32(t.encode()):08x}.npy'            # what was read is kept until it's painted, so stopping loses nothing
def read(model, texts, out):                                            # its own process, so that all of its memory goes back at the end
    import openvino as ov, openvino_genai as g
    core = ov.Core(); m = core.read_model(f'{model}/text_encoder/openvino_model.xml'); m = ov.Model([m.output(f'hidden_states.{k}') for k in LAYERS], m.get_parameters()); net = core.compile_model(m, 'CPU'); tok = g.Tokenizer(f'{model}/tokenizer')
    for t in texts:
        ids = np.array(tok.encode(f'<|im_start|>user\n{t}<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n', add_special_tokens=False).input_ids.data)[0][:LONG]; pad = LONG - len(ids)
        got = net({'input_ids': np.pad(ids, (0, pad), constant_values=151643)[None].astype(np.int64), 'attention_mask': np.pad(np.ones(len(ids)), (0, pad))[None].astype(np.int64)})
        np.save(kept(out, t), np.concatenate([got[k] for k in range(len(LAYERS))], axis=-1).astype(np.float32))
def shift(tokens, steps):                                               # how the noise comes off depends on how big the picture is
    a, b = 1.6927e-4 * tokens + .45666666, 8.73809524e-05 * tokens + 1.89833333
    if tokens > 4300: return a
    k = (a - b) / 190; return k * steps + a - 200 * k
class Painter:
    def __init__(self, model):
        import openvino as ov
        core = ov.Core(); self.t = core.compile_model(f'{model}/transformer/openvino_model.xml', 'CPU'); self.v = core.compile_model(f'{model}/vae_decoder/openvino_model.xml', 'CPU'); c = json.load(open(f'{model}/vae_decoder/config.json'))
        self.mean = np.array(c['bn_running_mean_data'], np.float32)[None, :, None, None]; self.std = np.sqrt(np.array(c['bn_running_var_data'], np.float32) + c['batch_norm_eps'])[None, :, None, None]
    def __call__(self, words, w, h, seed, steps=4):
        H, W = h // 16, w // 16; x = np.random.default_rng(seed).standard_normal((1, H * W, 128), np.float32)
        where = np.zeros((1, H * W, 4), np.float32); where[0, :, 1] = np.repeat(np.arange(H), W); where[0, :, 2] = np.tile(np.arange(W), H); said = np.zeros((1, words.shape[1], 4), np.float32); said[0, :, 3] = np.arange(words.shape[1])
        e = math.exp(shift(H * W, steps)); s = [e / (e + 1 / v - 1) for v in np.linspace(1, 1 / steps, steps)] + [0.]
        for a, b in zip(s, s[1:]): x = x + (b - a) * self.t({'hidden_states': x, 'encoder_hidden_states': words, 'timestep': np.array([a], np.float32), 'img_ids': where, 'txt_ids': said})[0]
        z = x.transpose(0, 2, 1).reshape(1, 128, H, W) * self.std + self.mean; z = z.reshape(1, 32, 2, 2, H, W).transpose(0, 1, 4, 2, 5, 3).reshape(1, 32, H * 2, W * 2)
        return ((self.v({'latent_sample': z})[0][0].transpose(1, 2, 0) / 2 + .5).clip(0, 1) * 255).round().astype(np.uint8)
def paint(model, jobs, out, each):                                      # jobs: (name, width, height, words, seed). `each` gets the name and the picture
    keep = f'{out}/words'; os.makedirs(keep, exist_ok=True); t = time.time(); new = [j[3] for j in jobs if not os.path.exists(kept(keep, j[3]))]
    if new: json.dump(new, open(f'{keep}/all.json', 'w')); subprocess.run([sys.executable, os.path.abspath(__file__), model, keep], check=True)
    print('read', len(new), round(time.time() - t), 's', flush=True); go = Painter(model)
    for n, w, h, words, seed in jobs:
        while os.path.exists(f'{out}/pause'): time.sleep(2)             # so tests can have the machine to themselves
        t = time.time(); each(n, go(np.load(kept(keep, words)), w, h, seed)); os.remove(kept(keep, words)); print(n, round(time.time() - t), 's', flush=True)
if __name__ == '__main__': read(sys.argv[1], json.load(open(f'{sys.argv[2]}/all.json')), sys.argv[2])
