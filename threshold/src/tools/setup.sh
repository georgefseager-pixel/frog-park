#!/bin/bash
# Installs Godot 4.8 and its web export templates. Safe to run twice.
set -e
V=4.8
command -v godot >/dev/null && exit 0
URL=https://github.com/godotengine/godot/releases/download/$V-stable
T=$HOME/.local/share/godot/export_templates/$V.stable
W=$(mktemp -d); cd "$W"
curl -fsSL -o g.zip "$URL/Godot_v$V-stable_linux.x86_64.zip" &
curl -fsSL -o t.zip "$URL/Godot_v$V-stable_export_templates.tpz"
wait
unzip -q g.zip && install -m 755 "Godot_v$V-stable_linux.x86_64" /usr/local/bin/godot
mkdir -p "$T"
unzip -q -o -j t.zip 'templates/web_nothreads_*' templates/version.txt -d "$T"
cd / && rm -rf "$W"
godot --headless --version
