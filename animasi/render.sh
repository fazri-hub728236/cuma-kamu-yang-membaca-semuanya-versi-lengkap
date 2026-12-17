#!/bin/bash
# bash render.sh <adegan terakhir> <keluaran.mp4> [adegan yang dirender ulang, mis. "5 8 12"; kosong = yang belum ada; "suara" = hanya suara]
# Tiap adegan jadi kerja/aNN.mp4 (3 proses), disambung, lalu dipasangi campuran Audio Final + lapisan suara.
set -e; cd "$(dirname "$0")"; export SAMPAI=$1; mkdir -p ../kerja
satu(){ n=$(printf %02d $1); read a b < <(node -p "const j=require('./adegan.json')[$1-1];Math.round(j.mulai*30)+' '+Math.round(j.selesai*30)")
 (set -o pipefail; node render.js rentang $a $b | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i - -vf "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset slow -crf 16 -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../kerja/t$n.mp4) && mv ../kerja/t$n.mp4 ../kerja/a$n.mp4 && echo "adegan $1 selesai ($((b-a)) frame)" || echo "ADEGAN $1 GAGAL"; }
export -f satu
if [ "$3" != suara ]; then L="${3#hanya }"; [ -z "$L" ] && for i in $(seq 1 $1); do [ -f ../kerja/a$(printf %02d $i).mp4 ] || L="$L $i"; done; echo $L | tr ' ' '\n' | xargs -P ${PROSES:-3} -I{} bash -c 'satu {}'; fi
case "$3" in hanya*) exit 0;; esac
for i in $(seq 1 $1); do echo "file 'a$(printf %02d $i).mp4'"; done > ../kerja/daftar.txt
node kejadian.js $1 > ../kerja/kejadian.log && python suara.py $1 > ../kerja/suara.log; tail -3 ../kerja/suara.log
N=$(node -p "Math.round(require('./adegan.json')[$1-1].selesai*30)"); D=$(node -p "$N/30"); ffmpeg -v error -y -f concat -i ../kerja/daftar.txt -i ../kerja/campuran.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t $D -movflags +faststart "$2"; echo "BERES $N frame"
