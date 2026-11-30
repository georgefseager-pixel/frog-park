"""Write dist/play.html (the artifact page body) and print the files map for publishing dist/ as an artifact."""
import os, re, json
D = os.path.join(os.path.dirname(__file__), '..', 'dist')
idx = open(os.path.join(D, 'index.html')).read()
js = re.search(r'src="\./(build/[^"]+\.js)"', idx).group(1)
css = re.search(r'href="\./(build/[^"]+\.css)"', idx).group(1)
page = f'''<title>Friggle Fraggle and the Hollow Heart</title>
<meta name="theme-color" content="#1d1620">
<link rel="stylesheet" href="{css}">
<style>html, body {{ height: 100%; background: #140e12; color-scheme: dark; }} #root {{ height: 100%; }}</style>
<div id="root"></div>
<script type="module" src="{js}"></script>
'''
open(os.path.join(D, 'play.html'), 'w').write(page)
files = {}
for root, _, fs in os.walk(D):
    for f in fs:
        rel = os.path.relpath(os.path.join(root, f), D)
        if rel.startswith(('build/', 'assets/')): files[rel] = os.path.abspath(os.path.join(D, rel))
json.dump(files, open(os.path.join(D, 'files.json'), 'w'), indent=0)
print(len(files), 'files')
