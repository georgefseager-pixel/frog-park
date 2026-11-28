#!/usr/bin/env python3
"""Bundle the game into one self-contained HTML file for publishing as a
claude.ai artifact (multi-file artifacts don't open on older iPhones).

    python3 bundle.py [output.html]      (default: dist/index.html)

Inlines style.css, the icon and every js/*.js; Three.js still loads from
the CDN. Leaves out the doctype/html/head/body tags and the viewport meta,
which the artifact host adds itself.
"""
import base64, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "dist", "index.html")
read = lambda p: open(os.path.join(here, p), encoding="utf-8").read()

s = read("index.html")
s = re.sub(r"<!DOCTYPE html>\s*<html[^>]*>\s*<head>\s*", "", s)
s = re.sub(r"\s*<meta charset[^>]*>", "", s)
s = re.sub(r'\s*<meta name="viewport"[^>]*>', "", s)
s = s.replace("</head>\n<body>\n", "\n").replace("</body>\n</html>\n", "")
title = re.search(r"\s*<title>.*?</title>", s).group(0)
s = title.strip() + "\n" + s.replace(title, "", 1)
s = s.replace('  <link rel="manifest" href="manifest.webmanifest">\n', "")
s = s.replace('  <link rel="stylesheet" href="style.css">', "<style>\n" + read("style.css") + "</style>")
icon = "data:image/svg+xml;base64," + base64.b64encode(read("icon.svg").encode()).decode()
s = s.replace('href="icon.svg"', 'href="' + icon + '"')
s = re.sub(r'<script src="(js/[a-z]+\.js)"></script>',
           lambda m: "<script>\n" + read(m.group(1)).replace("</script", "<\\/script") + "\n</script>", s)

os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, "w", encoding="utf-8").write(s)
print(f"wrote {out} ({len(s) // 1024} KB)")
