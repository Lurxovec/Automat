#!/usr/bin/env bash
# patrik.sh new DIR | voice DIR | sheet DIR | render DIR [NAZEV]
set -euo pipefail
K="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cmd=$1; mkdir -p "$2"; cd "$2"; PY=./venv/bin/python
case $cmd in
new)
  cp "$K"/assets/{engine.js,index.html} .; for f in script.json scenes.js; do [ -e $f ] || cp "$K/assets/priklad/$f" .; done
  [ -e package.json ] || npm init -y >/dev/null; npm i --silent @fontsource/montserrat
  [ -x $PY ] || python3 -m venv venv; ./venv/bin/pip install -q piper-tts numpy pillow 2>&1 | grep -v notice || true
  B=https://huggingface.co/rhasspy/piper-voices/resolve/main/cs/cs_CZ/jirka/medium
  for f in onnx.json onnx; do [ -s v.$f ] || { curl -sSfL -m 100 -o tmp.dl $B/cs_CZ-jirka-medium.$f && mv tmp.dl v.$f; }; done; echo "pripraveno: $PWD";;
voice) $PY "$K/scripts/voice.py"; $PY "$K/scripts/timeline.py"; $PY "$K/scripts/audio.py";;
sheet) $PY "$K/scripts/sheet.py";;
render)
  O=${3:-patrik}.mp4; pids=(); for k in 0 1 2 3; do node "$K/scripts/render.js" video $k 4 & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
  printf "file part%d.mp4\n" 0 1 2 3 > p.txt
  ffmpeg -v error -y -f concat -i p.txt -i mix.wav -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 44100 -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
  ffmpeg -v error -y -i "$O" -vf "fps=1,scale=216:-1,tile=8x5" -frames:v 1 final.jpg; ffprobe -v error -show_entries format=duration,size -of csv "$O"; echo "$PWD/$O";;
*) echo "neznamy prikaz $cmd"; exit 1;; esac
