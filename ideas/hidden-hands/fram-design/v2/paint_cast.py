from pathlib import Path
import sys
out = Path(__file__).resolve().parent
sys.path.insert(0, str(out.parents[3] / 'blender'))
import hh_face as F
import hh_coat as C
tex = out / 'textures'
tex.mkdir(exist_ok=True)
cast = [
 ('nansen', (.70,.27,.11), 'jacket','sly','raised','smirk','curly',(.92,.69,.35)),
 ('sverdrup',(.13,.26,.41),'uniform','dot','angry','flat','walrus',None),
 ('hauler',(.18,.44,.33),'jacket','dot','worried','gritted',None,(.91,.66,.30)),
 ('lookout',(.52,.14,.21),'jacket','ring','worried','o',None,(.63,.76,.82))]
for name,col,kind,eyes,brows,mouth,tache,scarf in cast:
    F.face(str(tex/f'face_{name}_acting.png'),eyes,brows,mouth,tache,blush=True,look=.035,hair_='sides')
    C.coat(str(tex/f'coat_{name}.png'),col,kind,scarf=scarf,suspenders=name=='hauler')
