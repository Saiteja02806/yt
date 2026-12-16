import fs from 'node:fs'
import * as THREE from 'three'
import assert from 'node:assert/strict'
import {transformSync} from 'esbuild'
const src=fs.readFileSync(new URL('../hh_myth/FreshMythGarment.tsx',import.meta.url),'utf8')
const code=src.slice(src.indexOf('const INK'),src.indexOf('function makeHull')).replaceAll('export ','')
const sampler=new Function('THREE',transformSync(code,{loader:'tsx'}).code+';return makeSurfaceSampler')(THREE)
const fit=(b,l)=>sampler('pandit',.57,.868,p=>p,{anatomy:true,contour:.3,cut:'seller',mass:1,breath:b,load:l})
for(const b of [-1,0,1])for(const l of [-.5,0,1]){
 const f=fit(b,l)


 for(let i=0;i<32;i++){
  const a=i*Math.PI/16
  for(let j=25;j<95;j++)assert(f(a,j/100).y<f(a,(j+1)/100).y)
 }
}

const legacy=sampler('pandit',.6,.8,p=>p,'seller')
assert(Math.abs(legacy(0,.56).z-(.5614*.84+.075)*.6)<1e-6)
for(const [role,cut,mass] of [['pandit','seller',1],['tenali','farmer',.14],['tenali','farmer',.31],['tenali','farmer',.24],['thief','worker',.19],['tatacharya','elder',.37]]){
  for(const breath of [-1,1])for(const load of [-.5,1])for(const lag of [-1,1]){
    const s=sampler(role,1,1,p=>p,{anatomy:true,contour:.3,cut,mass,breath,load,lag})
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      let prev=s(a,.25)
      for(let j=26;j<=100;j++){
        const p=s(a,j/100)
        assert(p.y>prev.y && p.toArray().every(Number.isFinite),[role,breath,load,lag,i,j])
        prev=p
      }
    }
    assert(s(0,.59).z>s(0,.48).z)
    const z=v=>s(0,v).z
    if(role==='pandit')assert(z(.584)>z(.746)+.05 && z(.584)>z(.84)+.04 && z(.84)>z(.932)+.03)
    
    
    for(let v=.26;v<.95;v+=.01)assert(Math.abs(z(v+.01)-z(v))<.035,[role,v,z(v),z(v+.01)])
    assert(s(Math.PI/2,.92).x>s(Math.PI/2,.965).x)
    if(role==='pandit'&&breath===-1&&load===0&&lag===0){
      const relaxed=sampler('pandit',1,1,p=>p,{anatomy:true,contour:.3,cut,mass,breath:1,load:0,lag:0})
      assert(Math.abs(relaxed(0,.59).z-s(0,.59).z)<.01 && Math.abs(relaxed(0,.84).z-s(0,.84).z)<.015)
    }
  }
}
console.log('6 profiles x 8 motion limits, shoulders, no folded torso rows, breath and legacy seller passed')
