"""every line in one go, so it's one performance. take/<name>.wav Costs about 1.5 cents, so only with George's go-ahead.   python voice_take.py <name> <voice> <temperature>   -> $WORK/take/<name>.wav"""
import sys, os, json, base64, urllib.request
H = os.environ['WORK']; os.makedirs(H + '/take', exist_ok=True); name, voice, temp = sys.argv[1], sys.argv[2], float(sys.argv[3])
WHO = """You are a British actress born and brought up in South London, recording battle barks for a dark, serious action game, all in ONE continuous take.
THE CHARACTER: Rae, twenty-five, a punk. Think of the singer of a snotty London punk band shouting between songs in a tiny club: brash, mouthy, sneering, raw throat, full of front.
THE ACCENT, the most important thing: broad working-class SOUTH LONDON, the same in every single line from the first word to the last. Glottal stops ("tha'", "ge'"), "down" is "dahn", "off" is short and hard, no r at the ends of words. Never northern, never posh, never American, never Irish or Scottish.
THE VOICE: low in her chest, rough, gravelly and STEADY. She BARKS: short, hard, flat, clipped shouts like a drill sergeant, each with a hard stop. No vibrato, no wobble, no quaver, no crying, no singing, no breathy whisper, no sighing, no drawn-out vowels.
Perform only the lines, exactly as they're spelled, in order, once each, with a clear second and a half of complete silence between them. Never say the numbers or the directions, and add nothing."""
LINES = """1 (standing over something she's just flattened, sneering): "Stay dahn!"
2 (mouthy, loud, wants more): "Is tha' it?"
3 (hard, already moving on): "Next!"
4 (hit and on the floor, furious about it, teeth gritted): "I'm FINE!"
5 (a mate has gone down, an order across the street): "Ge' UP! Come ON!"
6 (something's on top of her mate, full-throated and furious): "Oi! Ge' OFF 'em!"
7 (a mate's been killed, low and hard, all threat): "You're DEAD for tha'!\""""
body = {'model': 'gpt-audio-1.5', 'modalities': ['text', 'audio'], 'audio': {'voice': voice, 'format': 'wav'}, 'temperature': temp, 'max_completion_tokens': 1200, 'messages': [{'role': 'system', 'content': WHO}, {'role': 'user', 'content': LINES}]}
d = json.load(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/chat/completions', json.dumps(body).encode(), {'content-type': 'application/json'}), timeout=100)); m = d['choices'][0]['message']; open(f'{H}/used.jsonl', 'a').write(json.dumps({'voice': voice, 'line': 'take-' + name, 'usage': d['usage']}) + '\n')
open(f'{H}/take/{name}.wav', 'wb').write(base64.b64decode(m['audio']['data'])); print(name, voice, repr(m['audio']['transcript'][:300]))
