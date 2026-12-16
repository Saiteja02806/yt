// @ts-nocheck
import React,{useLayoutEffect,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import * as T from 'three'
import {Player,Location} from './HalfMoustache'
import {WeddingLight,lensPass} from './WeddingFinish'
import {blocking,stepBack,cue,pulse} from './wedding-motion.mjs'
import {Cast,Capture} from './WeddingCast'
const root=createRoot(document.getElementById('app'))
window.frame=([s,w,h])=>new Promise((resolve,reject)=>{
 const plan=blocking(s),{i,t}=plan
 root.render(<div style={{width:w,height:h}}><Canvas flat shadows dpr={1} frameloop="never"
 gl={{preserveDrawingBuffer:true,powerPreference:'high-performance',antialias:true}}>
 <WeddingLight/><Location name={['courtyard','estate','estate','mandapam','site','estate'][i]} occupied={i===0?'acting':false}/>
 <Cast key={i} i={i} t={t}/><Capture req={{resolve,reject,s}} plan={plan}/>
 </Canvas></div>)
})

