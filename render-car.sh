#!/bin/sh
# PNG de todos os slides de todas as estruturas em revisao/car-<estrutura>-<i>.png
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "$(dirname "$0")"
for e in projeto:8 historia:7 ensaio:7 modular:7 processo:7 detalhes:9 educativo:5; do
  id=${e%%:*}; n=${e##*:}; i=0
  while [ $i -lt $n ]; do
    "$CH" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=4000 --window-size=1080,1350 --screenshot="revisao/car-$id-$i.png" "http://localhost:4850/slide.html?e=$id&i=$i" >/dev/null 2>&1
    i=$((i+1))
  done
  ffmpeg -loglevel error -y -start_number 0 -i "revisao/car-$id-%d.png" -vf "scale=300:-1,tile=${n}x1:padding=6:color=gray" -frames:v 1 "ref/car-$id.png"
done
