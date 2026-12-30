"""Voices, by OpenAI's gpt-audio-1.5. Every line is a call that costs about half a cent, so only with George's go-ahead.   python voices.py <voice[,voice]> [line ...]   -> $WORK/raw/<voice>-<line>.wav, and what it used in $WORK/used.jsonl. Never buys the same one twice. Only Rae's test lines so far"""
import sys, os, json, base64, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
H = os.environ['WORK']; os.makedirs(H + '/raw', exist_ok=True); WHO = """You are a first-rate voice actor in a recording booth, performing short battle shouts for a dark, serious action game. This is acting, not reading aloud and not conversation.
You are RAE: a British woman in her mid twenties, a goth and a punk, small, strong and always first through the door of a fight. Rough, everyday London accent: dropped t's, glottal stops, nothing posh, nothing American. A slightly husky, scratchy voice with a sneer in it. Quick to anger and fiercely loyal. Never cute, never chirpy, never a cartoon.
Perform EXACTLY the words you're given, once, and nothing else: no greeting, no comment, no extra words. Words in CAPITALS are hit hardest. Start straight away and stop dead at the end."""
LINES = {
 'stay': ('Stay down.', "She has just blown a monster off its feet with a shotgun and is standing over it, out of breath. Low, cold and quiet, through her teeth. Not shouted."),
 'see': ('Did you SEE that?', "She has just made the shot of her life. A breathless, wild, delighted yell to her teammates across a noisy street, half laughing."),
 'isthat': ('Is that it?', "She has just flattened something twice her size. Loud, scornful, spoiling for more, shouted at the rest of them."),
 'fine': ("I'm fine. I'm FINE. I just need to lie here a second.", "She has just been badly hurt and has gone down. In real pain, gasping, words squeezed out between breaths, trying to sound annoyed rather than frightened. The last part fades as she loses strength."),
 'doug': ('DOUG! NO! Get OFF him!', "She is watching a monster kill her friend and is too far away to stop it. Screamed at the top of her lungs, voice cracking and tearing, horrified, then furious on the last words."),
 'bea': ("BEA! I'll burn every last ONE of you!", "Her friend has just been killed in front of her. The name is a raw scream of grief. Then a shaking, tearful, murderous roar at the monsters that did it."),
}
def one(voice, k):
    out = f'{H}/raw/{voice}-{k}.wav'
    if os.path.exists(out): return f'{voice} {k}: already got it'
    line, how = LINES[k]; body = {'model': 'gpt-audio-1.5', 'modalities': ['text', 'audio'], 'audio': {'voice': voice, 'format': 'wav'}, 'max_completion_tokens': 700, 'messages': [{'role': 'system', 'content': WHO}, {'role': 'user', 'content': f'How to play it: {how}\n\nThe line, word for word: "{line}"'}]}
    r = urllib.request.Request('https://api.openai.com/v1/chat/completions', json.dumps(body).encode(), {'content-type': 'application/json'})
    try: d = json.load(urllib.request.urlopen(r, timeout=90))
    except urllib.error.HTTPError as e: return f'{voice} {k}: {e.code} {e.read().decode()[:300]}'
    m = d['choices'][0]['message']; u = d['usage']; json.dump({'voice': voice, 'line': k, 'usage': u}, open(f'{H}/used.jsonl', 'a')); open(f'{H}/used.jsonl', 'a').write('\n')
    if not m.get('audio'): return f'{voice} {k}: no sound came back: {str(m)[:300]}'
    open(out, 'wb').write(base64.b64decode(m['audio']['data'])); return f"{voice} {k}: said {m['audio']['transcript']!r}"
def cost():
    t = 0
    for l in open(f'{H}/used.jsonl'): u = json.loads(l)['usage']; a = u['completion_tokens_details'].get('audio_tokens', 0); t += u['prompt_tokens'] * 2.5e-6 + a * 64e-6 + (u['completion_tokens'] - a) * 10e-6
    return t
if __name__ == '__main__':
    voices, keys = sys.argv[1].split(','), sys.argv[2:] or list(LINES)
    with ThreadPoolExecutor(3) as p: print('\n'.join(p.map(lambda q: one(*q), [(v, k) for v in voices for k in keys])))
    print(f'so far: {cost() * 100:.2f} cents')
