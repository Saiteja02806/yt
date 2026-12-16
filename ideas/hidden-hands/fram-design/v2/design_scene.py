"""Fram visual development. Run in Blender 4.2 with -- deck, cabin, or ice."""
from pathlib import Path
import sys, math, random
import bpy
from mathutils import Vector
out = Path(__file__).resolve().parent
sys.path.insert(0, str(out.parents[3] / 'blender'))
import hh_set as S
import hh_kit as K
from ep08_lib import camera, light, tube
scene_name = sys.argv[-1]
sc = S.begin(32,720,1280,False)
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
K.TEX = str(out/'textures')
rng=random.Random(1893)
rad=math.radians
S.sky((.018,.038,.105),(.15,.25,.43),.65)
brass=S.flat('Weathered brass',(.48,.28,.09),.38,.45)
iron=S.flat('Forged iron',(.045,.057,.065),.45)
snow=S.flat('Wind packed snow',(.67,.81,.91))
ice=S.flat('Fractured blue ice',(.16,.39,.58),.44)
ink=S.flat('Tar and lettering',(.044,.027,.024))
rope=S.flat('Hemp',(.34,.21,.105))
paper=S.flat('Waxed chart',(.77,.60,.35))
glow=S.emit('Lamp flame',(1,.49,.105),3.5)
def grain(name,col,axis=(1,25,35)):
    mat=S.flat(name,col,.71)
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    coords=nodes.new('ShaderNodeTexCoord')
    scale=nodes.new('ShaderNodeVectorMath'); scale.operation='MULTIPLY'
    scale.inputs[1].default_value=axis
    links.new(coords.outputs['Object'],scale.inputs[0])
    noise=nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=3.5
    noise.inputs['Distortion'].default_value=.38
    links.new(scale.outputs[0],noise.inputs[0])
    ramp=nodes.new('ShaderNodeValToRGB')
    for stop,factor,pos in zip(ramp.color_ramp.elements,(.52,1.3),(.26,.74)):
        stop.position=pos; stop.color=(*[min(v*factor,1) for v in col],1)
    links.new(noise.outputs['Fac'],ramp.inputs[0])
    bs=nodes['Principled BSDF']; links.new(ramp.outputs[0],bs.inputs['Base Color'])
    bump=nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.12; bump.inputs['Distance'].default_value=.012
    links.new(noise.outputs['Fac'],bump.inputs['Height']); links.new(bump.outputs[0],bs.inputs['Normal'])
    return mat
wood=grain('Pitch pine',(.36,.17,.073))
walnut=grain('Tarred timber',(.14,.069,.045))
lightwood=grain('Crate pine',(.56,.34,.15))
def box(name,pos,dim,mat,bevel=.012,rot=(0,0,0)):
    return S.box(pos,dim,mat,bevel,rot,name)
def rod(name,a,b,r,mat):
    a,b=Vector(a),Vector(b); o=S.cyl((a+b)/2,r,(b-a).length,mat,v=16,name=name)
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def line(name,points,r,mat):
    return S.to_set(tube(name,points,r,mat))
def lamp(x,y,z):
    for h,r in [(0,.13),(.045,.11),(.31,.12),(.34,.085)]:
        S.cyl((x,y,z+h),r,.035,iron,v=24,name='Lamp collar')
    S.ball((x,y,z+.17),1,glow,(.075,.075,.115),'Lamp globe')
    for i in range(4):
        a=i*math.pi/2+.5
        rod('Lamp guard',(x+.10*math.cos(a),y+.10*math.sin(a),z+.04),(x+.108*math.cos(a+.4),y+.108*math.sin(a+.4),z+.30),.009,brass)
    line('Bail',[(x-.086,y,z+.33),(x-.073,y,z+.46),(x,y,z+.5),(x+.073,y,z+.46),(x+.086,y,z+.33)],.009,iron)
    light('POINT',(x,y-.16,z+.18),42,(1,.49,.17),soft=.18)
def area(pos,target,power,col,size):
    return S.aim(light('AREA',pos,power,col,size=size),target)
def label(txt,pos,size,mat=ink):
    return S.label(txt,pos,size,mat,font=S.S['sans'],ext=.0006)
def crate(x,y,z,s=1,tag='PROVISIONS'):
    w,d,h=.56*s,.36*s,.30*s
    for i in range(3):
        box('Box slat',(x,y,z+(i+.5)*h/3),(w,d,h/3-.004),lightwood,.005)
    for dx in [-.405*w,.405*w]:
        box('Box batten',(x+dx,y-d/2-.01,z+h*.5),(.035*s,.023*s,h),wood,.003)
        for k in [.15,.85]:
            S.ball((x+dx,y-d/2-.024,z+k*h),.009*s,iron,(1,.28,1),'Nail')
    box('Ink stencil ground',(x,y-d/2-.005,z+h*.54),(w*.63,.012,h*.35),paper,.002)
    label(tag,(x,y-d/2-.014,z+h*.54),w*.078)
def actor(name,pos,rot,**pose):
    config={'nansen':((.72,.29,.11),(.75,.58,.34),'none'),'sverdrup':((.12,.25,.42),(.08,.12,.18),'peaked'),
            'hauler':((.19,.46,.32),(.15,.38,.27),'none'),'lookout':((.55,.13,.20),(.46,.11,.18),'none')}
    coat,cap,style=config[name]
    K.LOOKS[name]=dict(coat=coat,hair=(.17,.11,.08),hat=style,hat_col=cap,band=(.58,.42,.21))
    root=K.person(name,name,'acting',pos,rot,**pose)
    H=K.RIGS[name]['H']
    if style=='none':
        fabric=grain(name+' wool',cap,(28,28,1))
        def hatpart(tag,loc,size,m):
            o=K._sph(tag,1,loc,size,m);o.parent=H;K.ink_line(o,.006);o.visible_shadow=False
        hatpart('Cap crown',(0,.014,.145),(.223,.208,.118 if name!='hauler' else .16),fabric)
        hatpart('Rolled band',(0,.002,.137),(.227,.216,.056),fabric)
        if name!='lookout':
            for sx in [-1,1]:
                hatpart('Ear flap',(sx*.194,.022,.065),(.042,.124,.107),fabric)
        else:
            hatpart('Knitted tuft',(.015,.008,.268),(.049,.045,.044),fabric)
    return root
def mesh(name,verts,faces,mats,indices):
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);sc.collection.objects.link(o)
    for mat in mats:m.materials.append(mat)
    for poly,idx in zip(m.polygons,indices):poly.material_index=idx
    return o
def floe(x,y,z,r,seed):
    rand=random.Random(seed);n=10
    ring=[]
    for i in range(n):
        a=i*math.tau/n;rr=r*rand.uniform(.72,1.10)
        ring.append((x+rr*math.cos(a),y+rr*.62*math.sin(a),z+rand.uniform(-.045,.045)*r))
    verts=ring+[(px,py,pz-r*.18) for px,py,pz in ring]+[(x,y,z+.025*r)]
    faces=[(2*n,i,(i+1)%n) for i in range(n)]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    mesh('Broken floe',verts,faces,[snow,ice],[0]*n+[1]*n)
def deckboards():
    for j in range(24):
        box('Deck plank',(0,-2.8+j*.215,-.065),(6,.209,.12),wood,.005)
    for x in [-2,-1.3,-.6,.1,.8,1.5]:
        for y in [-1.9,-.83,.25,1.32]:
            S.ball((x,y,-.005),.011,iron,(1,1,.22),'Plug')
def rigging():
    for x,y,z in [(-1.1,1.8,3.9),(1.3,2.7,3.7)]:
        rod('Mast',(x,y,0),(x,y,z),.055,wood)
        for dx in [-1,.8]:
            line('Shroud',[(x+dx,y-.75,.08),(x+dx*.49,y-.39,z*.48),(x,y,z)],.009,rope)
        for k in range(7):
            f=.13+k*.095
            rod('Ratline',(x-(1-f),y-.75*(1-f),z*f),(x+.8*(1-f),y-.75*(1-f),z*f),.005,rope)
def pressure_deck():
    deckboards();rigging()
    for i in range(13):
        z=.08+i*.17
        box('Port cabin siding',(-1.31,1.02,z),(2.45,.16,.166),walnut)
        box('Starboard jamb panel',(1.18,1.02,z),(.98,.16,.166),wood)
    box('Open companionway interior',(.30,1.72,1.07),(1.14,.17,2.14),walnut)
    for x in [-.13,.67]:box('Jamb',(x,.92,1.06),(.105,.21,2.15),lightwood)
    box('Lintel',(.27,.93,1.76),(.93,.22,.15),lightwood)
    box('Lintel plaque',(.27,.805,1.76),(.53,.034,.101),iron)
    label('F R A M',(.27,.783,1.76),.071,paper)
    box('Open door',(.75,.62,.82),(.10,.65,1.64),wood)
    for z in [.29,1.19]:
        box('Hinge strap',(.688,.60,z),(.022,.52,.052),iron)
    lamp(-.68,.79,1.28)
    box('Sheltering cabin eave',(0,1.00,1.98),(3.45,.48,.09),walnut)
    box('Snow lip',(0,1.00,2.035),(3.48,.50,.035),snow)
    for i in range(2):crate(-.93,.54,.31*i)
    grip=((.085,-.245,-.19),(1,.3,-.4))
    actor('hauler',(-.22,-.39,0),0,armL=grip,armR=grip,legs='step',lean=13,roll=-9)
    crate(-.22,-.59,.44,.72)
    actor('lookout',(.39,.28,0),-12,armR='reach',armL='chest',legs='wide',lean=-5,roll=6)
    for k in range(4):
        line('Rope coil',[(-.59+.21*math.cos(i*.23),-.92+.11*math.sin(i*.23),.015+k*.012) for i in range(28)],.009,rope)
    area((-1.6,-1,2.3),(0,0,.85),125,(1,.60,.30),1.35)
    area((1.7,-.8,2.1),(0,.4,.8),165,(.34,.57,1),1.7)
    cam=camera((.10,-2.65,1.07),(0,.09,.90),34)
    cam.rotation_euler.rotate_axis('Z',rad(-5))
def cabin():
    deckboards()
    box('Overhead deck',(0,.55,2.19),(4.8,2.1,.16),walnut)
    for x in [-1,-.27,.52,1.2]:
        box('Overhead beam',(x,.61,2.08),(.09,2.0,.12),wood)
    for j in range(13):
        box('Quarter panel',(0,1.3,.09+j*.17),(4.7,.14,.165),walnut)
    for x in [-1.3,-.06,1.3]:box('Cabin brace',(x,1.19,1.1),(.08,.12,2.2),wood)
    for x in [-.65,.79]:
        box('Window bevel',(x,1.16,1.40),(.70,.12,.71),brass)
        box('Window twilight',(x,1.081,1.40),(.62,.045,.62),S.emit('Twilight',(.09,.27,.51),.9))
        box('Window mullion',(x,1.05,1.4),(.04,.065,.65),wood)
        box('Window crossbar',(x,1.05,1.4),(.65,.065,.04),wood)
    actor('nansen',(-.22,.04,0),19,armL='chin',armR='write',turn=-5,lean=12,legs='step')
    actor('sverdrup',(.45,.65,0),-25,armL='behind',armR='hips',turn=8,legs='stand')
    box('Chart table',(0,-.48,.53),(1.78,.68,.10),wood,.023)
    box('Chart drawer',(0,-.48,.40),(1.67,.60,.18),walnut)
    for x in [-.58,0,.58]:
        box('Drawer face',(x,-.80,.40),(.52,.035,.152),wood)
        rod('Drawer pull',(x-.04,-.836,.40),(x+.04,-.836,.40),.011,brass)
    for x in [-.78,.78]:
        box('Table leg',(x,-.74,.21),(.07,.07,.42),wood)
    chart=box('Polar chart',(-.07,-.49,.587),(.78,.51,.010),paper,.004)
    for radius in [.07,.13,.19]:
        line('Chart graticule',[(-.09+radius*math.cos(j*math.tau/40),-.48+radius*math.sin(j*math.tau/40),.595) for j in range(41)],.0018,rope)
    for j in range(8):
        ang=j*math.pi/4
        rod('Meridian',(-.09,-.48,.595),(-.09+.21*math.cos(ang),-.48+.21*math.sin(ang),.595),.0016,rope)
    for x in [-.33,.28]: S.cyl((x,-.49,.603),.023,.013,brass)
    for points in [[(-.32,-.40),(-.30,-.37),(-.27,-.36),(-.24,-.43),(-.19,-.46),(-.23,-.50),(-.28,-.49)],[(.03,-.65),(.02,-.60),(.09,-.58),(.11,-.54),(.18,-.54),(.22,-.49),(.25,-.49)]]:
        mesh('Chart coast',[(x,y,.598) for x,y in points],[tuple(range(len(points)))],[ink],[0])
    for txt,loc in [('GREENLAND',(-.26,-.54,.601)),('SIBERIA',(.16,-.60,.601))]:
        S.label(txt,loc,.025,ink,rot=(0,0,0),font=S.S['serif'],ext=.0001)
    for i in range(3):
        box('Logbook',(-.95,.75,.25+.086*i),(.42,.30,.074),[walnut,rope,iron][i],.009)
    for z in [.70,.90]:
        rod('Cabin pressure pipe',(-1.4,1.08,z),(1.5,1.08,z),.017,brass)
    lamp(-.61,-.47,.59)
    S.cyl((.45,-.61,.615),.109,.067,brass)
    S.cyl((.45,-.61,.653),.093,.008,paper)
    rod('Compass needle',(.40,-.65,.665),(.51,-.565,.665),.009,iron)
    area((-.9,-1.2,1.8),(0,0,.9),125,(1,.65,.39),1.1)
    area((1,.2,1.8),(0,0,.9),90,(.36,.61,1),1.1)
    camera((.15,-2.47,1.49),(-.035,.12,.87),35)
def ice_study():
    box('Sea lead',(0,0,-.18),(45,60,.12),S.flat('Arctic water',(.025,.12,.22),.23))
    for i in range(42):
        floe(rng.uniform(-8,8),rng.uniform(2,19),-.02,rng.uniform(.45,2.2),i)
    planking=grain('Longitudinal sheathing',(.34,.133,.052),(9,.8,32))
    darkplank=grain('Water darkened sheathing',(.115,.051,.026),(9,.7,32))
    def hull_x(t,z):
        return (1.8*t**.74+.025)*(.67+.33*(z+.48)/1.52)
    def hull_y(t,z):
        return -2.8+6*t+.83*max(0,1.04-z)**1.65*(1-t)**4
    for j in range(9):
        v=[];f=[]
        for k in range(19):
            t=k/18
            for z in [j*.17-.48,(j+1)*.17-.49]:
                x=hull_x(t,z)
                v.append((x,hull_y(t,z),z))
            if k:f.append((2*k-2,2*k-1,2*k+1,2*k))
        o=mesh('Hull strake',v,f,[darkplank if j<3 else planking],[0]*len(f))
        bevel=o.modifiers.new('Strake thickness','SOLIDIFY');bevel.thickness=.075
        other=mesh('Port strake',[(-x,y,z) for x,y,z in v],[tuple(reversed(face)) for face in f],[darkplank if j<3 else planking],[0]*len(f))
    line('Swept stem',[(.003,hull_y(0,z),z) for z in [-.45,-.22,0,.24,.52,.78,1.035]],.046,walnut)
    for side in [-1,1]:
        line('Snow traced bulwark',[(side*hull_x(t/16,1),-2.8+t*6/16,1.04) for t in range(17)],.027,snow)
    outline=[(hull_x(t/16,1),-2.8+t*6/16,.99) for t in range(17)]
    deck_outline=outline+[(-x,y,z) for x,y,z in reversed(outline)]
    mesh('Foredeck',deck_outline,[tuple(range(len(deck_outline)))],[wood],[0])
    rod('Foremast',(0,-.55,.99),(0,-.55,3.6),.062,wood)
    rod('Bowsprit',(0,-2.28,1.06),(0,-3.61,1.38),.032,wood)
    line('Forestay',[(0,-3.52,1.37),(0,-2.0,2.44),(0,-.55,3.55)],.008,rope)
    for sy in [-1.6,-.9,-.28,.38]:
        line('Shroud',[(hull_x((sy+2.8)/6,1),sy,1.04),(.2,(sy-.55)*.5,2.37),(0,-.55,3.48)],.006,rope)
    for t in [.18,.39,.62,.83]:
        y=-2.8+6*t; x=hull_x(t,1)
        rod('Guard post',(x,y,1),(x,y,1.40),.034,wood)
    points=[(hull_x(t,1),-2.8+t*6,1.4) for t in [.18,.39,.62,.83]]
    line('Gunwale',points,.045,wood)
    for y in [-2.61,-2.37,-1.83,-1.29,-.72,-.1,.7,1.4,2.1]:
        for j in range(7):
            z=-.05+j*.165
            t=(y+2.8)/6; x=hull_x(t,z)
            S.ball((x+.074,hull_y(t,z),z),.016,iron,(.32,1,1),'Sheathing fastener')
    for y in [-2.35,-1.42,.4,1.6]:
        for j in range(5):
            z=1.01-j*.049
            x=hull_x((y+2.8)/6,z)
            S.ball((x+.031,hull_y((y+2.8)/6,z),z),.046-j*.007,snow,(.58,2.1,1.08),'Frozen spray')
    for i,(x,y,r) in enumerate([(1.8,-1.3,.92),(2.15,-.55,1.15),(1.98,1.02,1.24),(-.8,-3.5,1.12),(.0,-2.9,.65),(2.84,-2.1,.71)]): floe(x,y,.0,r,100+i)
    area((2,-2,3),(0,0,.5),310,(.54,.78,1),3)
    area((1.5,3,2),(0,-.5,.65),190,(1,.64,.36),2.4)
    for k in range(26):
        y=rng.uniform(-2.92,-1.24); x=hull_x(max(0,(y+2.8)/6),.03)+rng.uniform(.02,.47)
        floe(x,y,rng.uniform(.008,.088),rng.uniform(.10,.30),220+k)
    camera((1.94,-4.98,1.02),(.36,-2.02,.55),31)
def oilskin_clue():
    water=S.flat('Deep water',(.017,.075,.12),.20)
    faceice=grain('Blue ice edge',(.065,.34,.47),(3,5,2))
    box('Greenland lead',(0,0,-.17),(50,60,.12),water)
    for i in range(32):
        floe(rng.uniform(-9,9),rng.uniform(1.6,15),-.01,rng.uniform(.4,1.4),i+60)
    ring=[(-1.10,-.50),(-.46,-.74),(.24,-.69),(.83,-.43),(.92,.20),(.68,.80),(-.27,.90),(-1.01,.46)]
    vertices=[(x,y,.09) for x,y in ring]+[(x*.98,y*.98,-.10) for x,y in ring]
    mesh('Clue floe',vertices,[tuple(range(8))]+[(i,8+i,8+(i+1)%8,(i+1)%8) for i in range(8)],[snow,faceice],[0]+[1]*8)
    silk=grain('Oiled ochre canvas',(.34,.154,.037),(12,4,14))
    silk.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.50
    stitch=S.flat('Waxed seam thread',(.54,.35,.14))
    def fabric(sign,u,v):
        # Centre edges meet from the crotch to the waistband. The knee on the right folds outward.
        split=max(0,(.60-v)/.60)
        x=sign*(u*(.157+.037*v)+split*(.07+.14*(1-v))+.035*split*math.sin(math.pi*v)**2)
        y=-.53+1.05*v+.10*max(sign,0)*math.sin(math.pi*v)
        z=.123+.018*math.sin(math.pi*u)+.016*math.sin(12*v+3*u)**2+.033*math.exp(-((v-.34)/.14)**2)*math.sin(6*u+3*v)**2
        return (x,y,z)
    for sign in [-1,1]:
        verts=[]; faces=[]
        for row in range(37):
            for col in range(13):
                verts.append(fabric(sign,col/12,row/36))
                if row and col:
                    k=row*13+col;faces.append((k-14,k-13,k,k-1) if sign>0 else (k-1,k,k-13,k-14))
        cloth=mesh('Folded trouser panel',verts,faces,[silk],[0]*len(faces))
        for f in cloth.data.polygons:f.use_smooth=True
        m=cloth.modifiers.new('Hem thickness','SOLIDIFY');m.thickness=.009
        for u in [.94]:
            line('Felled seam',[Vector(fabric(sign,u,v/40))+Vector((0,0,.003)) for v in range(41)],.002,stitch)
        for v in [.035,.925]:
            line('Hem stitch',[Vector(fabric(sign,u/16,v))+Vector((0,0,.003)) for u in range(17)],.002,stitch)
    box('Waistband',(0,.49,.164),(.38,.085,.019),silk,.007)
    for x in [-.12,0,.12]:
        S.cyl((x,.493,.18),.012,.009,iron,v=16)
    box('Reconstructed cloth name strip',(.125,.403,.172),(.125,.047,.008),paper,.002,rot=(0,0,-.08))
    S.label('L. NOROS',(.125,.40,.178),.022,ink,rot=(0,0,-.08),font=S.S['sans'],ext=.0002)
    for i in range(90):
        y=rng.uniform(-.67,.75); x=rng.uniform(-.78,.78)
        if abs(x)<.37 and -.51<y<.56:continue
        S.ball((x,y,.095),rng.uniform(.004,.017),snow,(1,1.4,.5),'Ice granule')
    for x,y,r in [(-.28,-.53,.073),(.25,-.48,.065),(.33,-.50,.054),(-.34,-.49,.055)]:
        floe(x,y,.134,r,rng.randrange(1000))
    area((-1.7,-.7,2.8),(0,0,0),160,(1,.80,.54),1.05)
    area((1.9,1,2.1),(0,0,.12),140,(.35,.66,1),1.8)
    camera((.27,-1.53,1.60),(0,.015,.10),48)
{'deck':pressure_deck,'cabin':cabin,'ice':ice_study,'clue':oilskin_clue}[scene_name]()
K.glow(1.35,7)
bpy.ops.file.pack_all()
sc.render.filepath=str(out/(scene_name+'.png'))
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.render.film_transparent=False
sc.render.image_settings.color_depth='8'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/(scene_name+'.blend')))
bpy.ops.render.render(write_still=True)
