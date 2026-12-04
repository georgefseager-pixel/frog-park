# usage: python3 icons/make_icon.py icons
# Builds every app icon size from rae-icon-128.png: a 128x128 PixelLab pixel-art portrait of an angry Rae with a frog
# sitting on her head and the Frogpocalypse piling up below her. Big sizes are scaled up pixel-for-pixel (crisp),
# small ones are scaled down smoothly; the browser-tab icons zoom in on her face so it still reads at 32 pixels.
import os, sys
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else here
src = Image.open(os.path.join(here, 'rae-icon-128.png')).convert('RGBA')
big = src.resize((512, 512), Image.NEAREST)                      # exactly 4x
big.save(os.path.join(out, 'icon-512.png'), optimize=True)
big.save(os.path.join(out, 'icon-maskable-512.png'), optimize=True)  # full-bleed; her face sits well inside Android's safe circle
src.resize((384, 384), Image.NEAREST).resize((192, 192), Image.LANCZOS).save(os.path.join(out, 'icon-192.png'), optimize=True)
big.convert('RGB').resize((180, 180), Image.LANCZOS).save(os.path.join(out, 'apple-touch-icon.png'), optimize=True)
face = src.crop((18, 22, 110, 114)).resize((368, 368), Image.NEAREST)  # her face (and the frog's feet), for the tab
m = Image.new('L', face.size); ImageDraw.Draw(m).rounded_rectangle((0, 0, face.width - 1, face.height - 1), radius=int(face.width * 0.22), fill=255)
face.putalpha(m)
for n in (32, 64): face.resize((n, n), Image.LANCZOS).save(os.path.join(out, f'favicon-{n}.png'), optimize=True)
print('ok')
