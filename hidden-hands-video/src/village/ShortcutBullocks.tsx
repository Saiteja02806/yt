import React from 'react';
import * as T from 'three';

type Point=[number,number,number];
const ink='#301d23',gold='#efa731',red='#b91e28',ivory='#fff2d8';
const sides=[-1,1];
const sphere=new T.SphereGeometry(1,28,20);
function Oval({p,s,c,r=[0,0,0],line=0}:{p:Point,s:Point,c:string,r?:Point,line?:number}){
  return <group position={p} rotation={r}>
    <mesh scale={s} geometry={sphere} castShadow><meshStandardMaterial color={c}/></mesh>
    {line>0&&<mesh scale={[s[0]+line,s[1]+line,s[2]+line]} geometry={sphere}><meshBasicMaterial color={ink} side={T.BackSide}/></mesh>}
  </group>;
}
// Cross sections follow the spine or a limb. Each row gives height, center X/Z and radii.
type Row=[number,number,number,number,number];
function loft(rows:Row[]){
  const xyz:number[]=[],idx:number[]=[];
  const spine=new T.CatmullRomCurve3(rows.map(([y,x,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.36);
  const width=new T.CatmullRomCurve3(rows.map(([,,,a,b])=>new T.Vector3(a,b,0)),false,'catmullrom',.36);
  const n=32,m=4*(rows.length-1);
  for(let i=0;i<=m;i++){
    const center=spine.getPoint(i/m),r=width.getPoint(i/m);
    for(let j=0;j<n;j++){
      const theta=j*Math.PI*2/n;
      xyz.push(center.x+r.x*Math.cos(theta),center.y,center.z+r.y*Math.sin(theta));
      const a=i*n+j,b=i*n+(j+1)%n;
      if(i<m)idx.push(a,a+n,b,b,a+n,b+n);
    }
  }
  for(let j=1;j<n-1;j++)idx.push(0,j,j+1,m*n,m*n+j+1,m*n+j);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}
function Form({g,c,line=.009}:{g:T.BufferGeometry,c:string,line?:number}){
  const outline=React.useMemo(()=>{
    const h=g.clone(),p=h.attributes.position,n=h.attributes.normal;
    for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+line*n.getX(i),p.getY(i)+line*n.getY(i),p.getZ(i)+line*n.getZ(i));
    return h;
  },[g,line]);
  React.useEffect(()=>()=>outline.dispose(),[outline]);
  return <>
    <mesh geometry={g} castShadow><meshStandardMaterial color={c} roughness={.9}/></mesh>
    <mesh geometry={outline}><meshBasicMaterial color={ink} side={T.BackSide}/></mesh>
  </>;
}
function Cord({points,c,r}:{points:Point[],c:string,r:number}){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return <mesh castShadow><tubeGeometry args={[path,28,r,9,false]}/><meshStandardMaterial color={c}/></mesh>;
}
const back=loft([[-.83,-.985,0,.02,.02],[-.74,-.99,0,.28,.275],[-.56,-.989,0,.384,.36],
  [-.17,-.944,0,.418,.382],[.18,-.97,0,.436,.37],[.42,-1.04,0,.461,.341],
  [.57,-1.066,0,.386,.29],[.74,-1.11,0,.27,.226],[.91,-1.14,0,.202,.18],[1.01,-1.16,0,.04,.08]]);
const head=loft([[.773,1.25,0,.067,.094],[.82,1.232,0,.155,.177],[.94,1.194,0,.215,.212],
  [1.12,1.116,0,.247,.259],[1.289,1.062,0,.266,.297],[1.441,1.044,0,.224,.263],[1.515,1.035,0,.13,.17],[1.54,1.03,0,.036,.05]]);
const horn=loft([[0,0,0,.078,.076],[.094,-.031,.079,.064,.061],[.205,-.067,.15,.047,.042],
  [.31,-.09,.181,.028,.026],[.41,-.09,.172,.005,.005]]);
const front=loft([[.084,.02,0,.061,.061],[.175,0,0,.068,.061],[.34,-.022,0,.056,.054],[.463,.008,0,.082,.075],
  [.623,-.02,0,.093,.083],[.84,-.025,0,.139,.131],[1.004,0,0,.113,.094],[1.102,0,0,.035,.038]]);
const hind=loft([[.085,0,0,.064,.061],[.18,-.023,0,.063,.061],[.411,-.116,0,.073,.065],
  [.51,-.094,0,.084,.07],[.686,.03,0,.149,.106],[.897,.03,0,.21,.159],[1.088,.013,0,.163,.127]]);
const hoof=loft([[0,.034,0,.105,.082],[.047,.028,0,.104,.082],[.111,0,0,.072,.069],[.135,0,0,.059,.057]]);
const bell=loft([[0,0,0,.078,.078],[.028,0,0,.077,.077],[.087,0,0,.046,.046],[.11,0,0,.02,.02]]);
function Face({coat,accent,side}:{coat:string,accent:string,side:number}){
  return <group position={[.76,1.18,0]} rotation={[0,side*.085,side*.042]}>
    <group position={[-.76,-1.18,0]}>
      <Form g={head} c={coat} line={.012}/>
      {sides.map(s=><group key={s} scale={[1,1,s]}>
        <group position={[.981,1.421,.188]}>
          <Form g={horn} c="#493435" line={.005}/>
          <Oval p={[-.012,.035,.035]} s={[.088,.041,.08]} r={[-.72,0,.19]} c={gold}/>
        </group>
        <group position={[1.015,1.302,.369]} rotation={[.33,.09,0]}>
          <Oval p={[0,0,0]} s={[.06,.093,.207]} c={accent} line={.009}/>
          <Oval p={[.036,-.004,.018]} s={[.031,.061,.153]} c="#c17262"/>
        </group>
        <group position={[1.285,1.245,.157]} rotation={[0,-.54,.22]}>
          <Oval p={[0,0,0]} s={[.03,.09,.084]} c={ink}/>
          <Oval p={[.007,0,0]} s={[.028,.078,.074]} c={ivory}/>
          <Oval p={[.021,.002,-.011]} s={[.021,.065,.054]} c="#442725"/>
          <Oval p={[.033,.001,-.014]} s={[.012,.052,.041]} c="#160f15"/>
          <Oval p={[.045,.027,-.024]} s={[.006,.017,.015]} c="white"/>
          <Cord points={[[.003,.106,-.064],[.003,.121,0],[-.022,.102,.066]]} r={.011} c={ink}/>
        </group>
        <Cord points={[[.841,1.38,.16],[.947,1.29,.292],[1.061,1.113,.262],[1.226,1.014,.226],[1.338,.98,.17]]} c={red} r={.018}/>
        <Oval p={[1.205,1.026,.224]} s={[.034,.034,.02]} c={gold}/>
      </group>)}
      <Cord points={[[1.23,1.012,-.226],[1.338,1.035,-.163],[1.418,1.059,0],[1.338,1.035,.163],[1.23,1.012,.226]]} c={red} r={.018}/>
      <Oval p={[1.29,.867,0]} s={[.181,.119,.221]} c="#d99378" line={.009}/>
      <Oval p={[1.327,.921,0]} s={[.173,.115,.234]} c="#80514c" line={.007}/>
      {sides.map(s=><Oval key={s} p={[1.475,.944,s*.099]} s={[.024,.032,.046]} r={[s*.36,-s*.38,0]} c="#29181b"/>)}
      <Cord points={[[1.435,.863,-.128],[1.461,.837,0],[1.435,.863,.128]]} c={ink} r={.009}/>
      <Oval p={[1.307,1.364,0]} s={[.02,.066,.024]} r={[0,0,.315]} c={red}/>
      <Oval p={[1.328,1.297,0]} s={[.015,.023,.023]} c={gold}/>
    </group>
  </group>;
}
export function Bullock({side}:{side:number}){
  const coat=side>0?'#fff0ce':'#c38858',accent=side>0?'#c69668':'#804429';
  return <group name={side>0?'Ivory bullock':'Chestnut bullock'}>
    <group rotation={[0,0,-Math.PI/2]}><Form g={back} c={coat}/></group>
    <Cord points={[[-.76,1.136,0],[-.868,.936,.039],[-.889,.63,.105],[-.922,.413,.177]]} c={accent} r={.027}/>
    <Oval p={[-.93,.34,.19]} s={[.052,.118,.054]} c={ink}/>
    {sides.map(s=>[true,false].map(f=>
      <group key={s+String(f)} position={[(f?.437:-.52)+s*side*(f?.035:-.056),0,s*.209]}>
        <Form g={f?front:hind} c={coat} line={.006}/>
        <Form g={hoof} c="#483031" line={.004}/>
        <Cord points={[[.135,.004,0],[.126,.044,0],[.093,.08,0]]} c={ink} r={.006}/>
      </group>))}
    <Oval p={[.634,.865,0]} s={[.19,.28,.121]} c={coat} line={.006}/>
    <Cord points={[[.665,1.325,-.18],[.722,1.12,-.272],[.778,.82,-.17],[.819,.766,0],[.778,.82,.17],[.722,1.12,.272],[.665,1.325,.18]]} c={red} r={.041}/>
    <group position={[.846,.634,0]}><Form g={bell} c={gold} line={.005}/>
      <Oval p={[0,0,0]} s={[.027,.027,.027]} c={ink}/>
      <Oval p={[0,.112,0]} s={[.027,.033,.029]} c={gold}/>
    </group>
    <Face coat={coat} accent={accent} side={side}/>
  </group>;
}
