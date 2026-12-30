"""Voices for nothing: Chatterbox (MIT, by Resemble AI), which reads a line in the voice and accent of a recording it's given. About 15 seconds a line, no graphics card.
  python3 -m venv, pip install chatterbox-tts "setuptools<81". From huggingface.co: ResembleAI/chatterbox (ve, t3_cfg and s3gen .safetensors, tokenizer.json, conds.pt) into $CB/model, and recordings into $CB/ref.
  The recordings are from the Voice Cloning Toolkit (University of Edinburgh, CC BY 4.0, so it has to be credited), as kept in kyutai/tts-voices/vctk. People who agreed to it, and it says where each one's from.
  python free_voice.py <folder> <ref[,ref]> <exaggeration 1.0> <cfg 0.4> <temperature 0.75> <seed> key="Words" ...
Words in CAPITALS sometimes get spelled out letter by letter, and one word alone (Next!) often goes wrong: try other seeds and check with voice_check.py"""
import sys, os, time, warnings, logging; warnings.filterwarnings('ignore'); logging.disable(logging.WARNING); os.environ.update(HF_HUB_OFFLINE='1', TQDM_DISABLE='1')
import torch, numpy as np; from scipy.io import wavfile; H = os.environ['CB']; torch.set_num_threads(int(os.environ.get('T', 4)))
from chatterbox.tts import ChatterboxTTS
out, refs, ex, cfg, temp, seed = sys.argv[1], sys.argv[2].split(','), *map(float, sys.argv[3:6]), int(sys.argv[6]); lines = [q.split('=', 1) for q in sys.argv[7:]]; os.makedirs(out, exist_ok=True); t0 = time.time()
m = ChatterboxTTS.from_local(H + '/model', 'cpu'); print(f'ready in {time.time() - t0:.0f}s', flush=True)
for r in refs:
    m.prepare_conditionals(f'{H}/ref/{r}.wav', exaggeration=ex)
    for k, w in lines: t = time.time(); torch.manual_seed(seed); x = m.generate(w, exaggeration=ex, cfg_weight=cfg, temperature=temp).squeeze().numpy(); wavfile.write(f'{out}/{r}-{k}.wav', m.sr, (np.clip(x, -1, 1) * 32767).astype('<i2')); print(f'{r}-{k} {len(x) / m.sr:.1f}s of sound in {time.time() - t:.0f}s', flush=True)
