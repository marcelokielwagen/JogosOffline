# bash prova.sh id id id ... : prova de vários lugares ao mesmo tempo (3 abas)
S=C:/Users/Minhoca/AppData/Local/Temp/claude/s/999019310242/scratchpad
for k in 0 1 2; do timeout 100 node ver.mjs $S/p "$@" $k/3 & done; wait
for i in "$@"; do python $S/mini.py $S/p/${i#mundo-}.jpg 1500 1 $S/p/$i.webp & done; wait
