import bpy
bpy.ops.wm.open_mainfile(filepath='D:/human-test/action/action_test.blend')
sc=bpy.context.scene; rig=bpy.data.objects['boyF']
# hide heavy meshes for speed
for o in bpy.data.objects:
    if o.type=='MESH': o.hide_viewport=True
prev={}
FLAT=[]
rows=[]
for f in range(0,360,1):
    sc.frame_set(f)
    r=[f]
    for s in ('Left','Right'):
        db=rig.data.bones; a0=db[s+'Foot'].head_local.z; t0=db[s+'ToeBase'].tail_local.z
        ank=rig.matrix_world@rig.pose.bones[s+'Foot'].head; tt=rig.matrix_world@rig.pose.bones[s+'ToeBase'].tail
        flat=(ank.z-a0)<0.025 and (tt.z-t0)<0.025
        if s+'a' in prev and flat:
            d=(ank-prev[s+'a']); d.z=0
            if d.length*30>0.25: FLAT.append(f)
        prev[s+'a']=ank.copy()
        heel=rig.matrix_world@rig.pose.bones[s+'Foot'].head; toe=rig.matrix_world@rig.pose.bones[s+'ToeBase'].tail
        low=min(heel.z,toe.z)
        v=(toe-prev[s]).length*30 if s in prev else 0
        prev[s]=toe.copy()
        r+= [round(heel.z,3), round(toe.z,3), round(v,2)]
    rows.append(r)
# report: penetration (z<-0.01), float during slow (both feet high), sliding: foot low (<0.06) but speed > 0.4 m/s
pen=[r[0] for r in rows if min(r[1],r[2],r[4],r[5])<-0.02]
flo=[r[0] for r in rows if min(r[1],r[2],r[4],r[5])>0.12]
sl=[r[0] for r in rows if (min(r[1],r[2])<0.05 and r[3]>0.5) or (min(r[4],r[5])<0.05 and r[6]>0.5)]
def rng(l):
    out=[];s=None
    for x in l:
        if s is None: s=p=x
        elif x==p+1: p=x
        else: out.append((s,p)); s=p=x
    if s is not None: out.append((s,p))
    return [(round(a/30,2),round(b/30,2)) for a,b in out]
print('PEN', len(pen), rng(pen)); print('FLOAT', len(flo), rng(flo)); print('SLIDE', len(sl), rng(sl))
print('FLATSLIDE', len(FLAT), rng(sorted(set(FLAT))))
print('MINZ', min(min(r[1],r[2],r[4],r[5]) for r in rows))
for r in rows[::15]: print('ROW', round(r[0]/30,1), r[1:])
