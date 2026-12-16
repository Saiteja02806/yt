const {orbit,dolly,EASE}=require('../../../../episode-12-fram/visual-polish-review/cinecode-trial/vendor/cinecode/starter/camera.mjs');

module.exports=function directCamera(patch,player){
  // 1.5–3.4 s. Track with a shallow arc, keeping the runner and the closing gap.
  const track=Array.from({length:58},(_,i)=>orbit([0,0,0],EASE.inOut(i/57),6.95,-116,-86,2.24));
  // 8.1–9.4 s. Ease into the exterior angle, then hold the frame for the impacts.
  const door=[-.38,2.77,-.39], position=[2.47,3.12,3.73];
  const distance=Math.hypot(...position.map((value,i)=>value-door[i]));
  const impact=Array.from({length:40},(_,i)=>
    dolly(position,door,EASE.out(Math.min(i/15,1)),distance,distance-.16));
  patch(player,'const sh = w.shake * 0.12;',`
  if(f>=1527 && f<=1584){
    const [x,,z]=w.hero.pos;
    const [dx,y,dz]=${JSON.stringify(track)}[f-1527];
    cam={pos:[x+dx,y,z+dz],look:[x+.46,2.0,z+.56],fov:64};
  }
  // 5.3–6.3 s. The stationary threshold lets the viewer see the crossing.
  if(f>=1641 && f<=1671){
    cam={pos:[-2.30,2.26,2.78],look:[.29,2.22,-.38],fov:74};
  }
  if(f>=1725 && f<=1764){
    cam={pos:${JSON.stringify(impact)}[f-1725],look:${JSON.stringify(door)},fov:60};
  }
  const sh = w.shake * 0.12;`);
};
