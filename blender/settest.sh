# usage: settest.sh <frame> ... : render these frames with EEVEE, then stack code vs Blender
G=C:/Users/chund/OneDrive/Desktop/yt/episode-03-binance/blender-full/glb
S=C:/Users/chund/AppData/Local/Temp/claude/9f584da59de3136c/beaf6c72-38ab-4fea-b483-257a42dd5caf/scratchpad
B=/c/tools/blender-4.2.3-windows-x64/blender.exe
ins=""; fl=""; n=0
for f in "$@"; do
  $B -b --python C:/Users/chund/OneDrive/Desktop/yt/blender/bridge_render.py -- $G $S/settest EEVEE $f $f 2>&1 | grep -E "FRAME|Error|Trace|rror:" | head -4
  p=$(printf %04d $f)
  if [ $f -lt 800 ]; then c=$(printf %03d $f); else c=$(printf %04d $f); fi
  ins="$ins -i $S/codefull/element-$c.jpeg -i $S/settest/$p.png"
  fl="$fl[$((2*n))]scale=360:640[c$n];[$((2*n+1))]scale=360:640[b$n];[c$n][b$n]vstack[v$n];"
  n=$((n+1))
done
st=""; for i in $(seq 0 $((n-1))); do st="$st[v$i]"; done
if [ $n -gt 1 ]; then H="${st}hstack=$n"; else H="${st}null"; fi
ffmpeg -v error -y $ins -filter_complex "${fl}${H}" $S/settest.jpg && echo stacked
