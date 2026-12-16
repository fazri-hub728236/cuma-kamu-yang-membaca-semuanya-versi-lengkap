#!/bin/bash
# bash render.sh <adegan terakhir> <keluaran.mp4> : render adegan 1..N, 3 proses, lalu buat lapisan suara dan pasang campurannya. HANYA_SUARA=1 memakai gambar yang sudah ada.
set -e; cd "$(dirname "$0")"; export SAMPAI=$1; mkdir -p ../kerja
N=$(node -p "Math.round(require('./adegan.json')[$1-1].selesai*30)"); K=3; pids=()
if [ -z "$HANYA_SUARA" ]; then
for((i=0;i<K;i++)); do a=$((N*i/K)); b=$((N*(i+1)/K)); (set -o pipefail; node render.js rentang $a $b | ffmpeg -v error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i - -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 ../kerja/b$i.mp4) & pids+=($!); done
for p in "${pids[@]}"; do wait $p; done
for((i=0;i<K;i++)); do echo "file 'b$i.mp4'"; done > ../kerja/daftar.txt
fi
node kejadian.js $1 && python suara.py $1
D=$(node -p "$N/30"); ffmpeg -v error -y -f concat -i ../kerja/daftar.txt -i ../kerja/campuran.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t $D -movflags +faststart "$2"
echo "BERES $N frame"
