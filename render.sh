#!/bin/sh
# Gera PNG de todos os exemplos em revisao/ usando Chrome headless (servidor em :4850)
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
cd "$(dirname "$0")"
for k in ${KS:-grade duas variacoes storyVar referencia carrossel storyNovo feed story modular cores}; do
  case $k in feed) n=13;; story) n=7;; modular) n=9;; cores) n=8;; referencia) n=21;; carrossel) n=2;; storyNovo) n=4;; variacoes) n=26;; storyVar) n=10;; grade) n=21;; duas) n=7;; esac
  case $k in story|storyNovo|storyVar) H=1920;; *) H=1350;; esac
  i=0; while [ $i -lt ${n:-0} ]; do
    "$CH" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=4000 --window-size=1080,$H --screenshot="revisao/$k-$i.png" "http://localhost:4850/peca.html?k=$k&i=$i" >/dev/null 2>&1
    i=$((i+1))
  done
done
ls revisao | wc -l
