export NODE_PATH=/opt/node22/lib/node_modules
# usage: final.sh 1 2 3
for e in ${@:-1 2 3}; do node shoot2.js $e range 4 > out/r$e.log 2>&1; tail -1 out/r$e.log; ls out/ep${e}_frames | wc -l
ffmpeg -v error -y -framerate 30 -i out/ep${e}_frames/%05d.jpg -i out/ep${e}_mix.wav -shortest -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -color_range tv -c:a aac -b:a 192k -movflags +faststart out/june_and_theo_ep$e.mp4; done; ls -la out/*30s*
