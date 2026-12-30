"""voice_check.py <wav ...>   what was really said (openai/whisper-small.en from huggingface.co, in $CB/asr), how much the pitch moves, and how alike the voice is from line to line. File names: <voice>-<line>.wav"""
import sys, os, warnings, logging, re; warnings.filterwarnings('ignore'); logging.disable(logging.WARNING); os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_VERBOSITY='error')
import torch, numpy as np, librosa; from scipy.io import wavfile; from safetensors.torch import load_file; H = os.environ['CB']; torch.set_num_threads(2)
from transformers import WhisperForConditionalGeneration as W, WhisperProcessor as P; from chatterbox.models.voice_encoder import VoiceEncoder
w, p = W.from_pretrained(H + '/asr').eval(), P.from_pretrained(H + '/asr'); ve = VoiceEncoder(); ve.load_state_dict(load_file(H + '/model/ve.safetensors')); ve.eval(); E, R = [], []
for f in sys.argv[1:]:
    x, _ = librosa.load(f, sr=16000); t, _ = librosa.effects.trim(x, top_db=32); y = np.concatenate([np.zeros(4000), x, np.zeros(8000)]).astype(np.float32)
    with torch.no_grad(): s = p.batch_decode(w.generate(p(y, sampling_rate=16000, return_tensors='pt').input_features, max_new_tokens=40), skip_special_tokens=True)[0].strip()
    f0 = librosa.yin(t, fmin=90, fmax=600, sr=16000, frame_length=1024, hop_length=160); e = librosa.feature.rms(y=t, frame_length=1024, hop_length=160)[0][:len(f0)]; v = f0[:len(e)][e > e.max() * .25]; E.append(ve.embeds_from_wavs([np.tile(t, max(1, int(32000 / len(t)) + 1))], sample_rate=16000)[0]); R.append((f, len(t) / 16000, np.median(v), np.percentile(v, 90) - np.percentile(v, 10), s))
E = np.array(E); E /= np.linalg.norm(E, axis=1, keepdims=True); g = [os.path.basename(f).rsplit('-', 1)[0] for f in sys.argv[1:]]
for i, (f, d, m, s, words) in enumerate(R): o = [k for k in range(len(R)) if g[k] == g[i] and k != i]; print(f"{os.path.basename(f)[:-4]:16s} {d:.1f}s  {m:.0f}Hz  moves {s:.0f}  like the others {E[o].mean(0) @ E[i] if o else 0:.2f}  {words}")
for q in dict.fromkeys(g): I = [k for k in range(len(R)) if g[k] == q]; M = E[I] @ E[I].T; print(f'== {q}: same voice {(M.sum() - len(I)) / (len(I) * (len(I) - 1)) if len(I) > 1 else 1:.2f}')
