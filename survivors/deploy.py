#!/usr/bin/env python3
"""Copy the game into a folder for the live copy (gh-pages:/frogpocalypse/), stamped with a build id.

    python3 deploy.py <dest-folder>

The build id is the UTC time. It goes into js/version.js (what the game is) and version.json
(what the game checks for: when it's newer, players get an "Update ready!" pop-up between runs).
Every script, the stylesheet and the art get ?v=<build> on their URLs, so the update can't be
served half-old from a cache. The dest folder is replaced entirely.
"""
import json, os, re, shutil, sys, time

src = os.path.dirname(os.path.abspath(__file__))
dest = os.path.abspath(sys.argv[1])
build = time.strftime('%Y%m%d%H%M%S', time.gmtime())

if os.path.exists(dest): shutil.rmtree(dest)
os.makedirs(dest)
for f in ('index.html', 'style.css', 'manifest.json'): shutil.copy(os.path.join(src, f), dest)
for d in ('js', 'art'): shutil.copytree(os.path.join(src, d), os.path.join(dest, d))
os.makedirs(os.path.join(dest, 'icons'))
for f in os.listdir(os.path.join(src, 'icons')):
    if f.endswith('.png') and f != 'rae-icon-128.png':  # the 128px source picture isn't served
        shutil.copy(os.path.join(src, 'icons', f), os.path.join(dest, 'icons'))

def edit(path, fn):
    p = os.path.join(dest, path); s = open(p).read(); n = fn(s)
    open(p, 'w').write(n)

edit('js/version.js', lambda s: s.replace("const BUILD = 'dev';", f"const BUILD = '{build}';"))
edit('index.html', lambda s: re.sub(r'(<script src="js/[\w-]+\.js|<link rel="stylesheet" href="style\.css)"', rf'\1?v={build}"', s))
for f in os.listdir(os.path.join(dest, 'js')):
    edit('js/' + f, lambda s: re.sub(r"'(art/[\w/-]+\.png)'", rf"'\1?v={build}'", s))
json.dump({'build': build}, open(os.path.join(dest, 'version.json'), 'w'))
assert f"BUILD = '{build}'" in open(os.path.join(dest, 'js/version.js')).read()
print('build', build, '->', dest)
