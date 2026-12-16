const {dolly,EASE}=require('../../../../episode-12-fram/visual-polish-review/cinecode-trial/vendor/cinecode/starter/camera.mjs');

module.exports = function chaseAction(patch,player,world){
  const target=[-.26,2.43,-.39], origin=[2.78,2.85,4.32];
  const r=Math.hypot(...origin.map((n,i)=>n-target[i]));
  const doorCamera=Array.from({length:40},(_,i)=>
    dolly(origin,target,EASE.out(i/39),r,r-.24));
  patch(world,'const zombies = YARD_ZOMBIES.map((Z, i) => zombiePose(Z, i, t, hero));',`
  const zombies = YARD_ZOMBIES.map((Z, i) => zombiePose(Z, i, t, hero));
  if(t>=52.55 && t<61.6){
    const lead=zombies[0];
    const blend=(lo,hi)=>{const u=ShortPL_clamp((t-lo)/(hi-lo));return u*u*(3-2*u);};
    const acquire=blend(52.55,52.95), brake=blend(56.66,58.60);
    const gap=3.20-1.37*blend(53.05,56.35);
    const z=(1-brake)*Math.max(1.06,hero.pos[2]+gap)+brake*.92;
    const x=(1-brake)*(hero.pos[0]+.92)+brake*.04;
    const ground=.625*blend(54.96,56.9);
    lead.pos=lerpV(lead.pos,[x,ground,z],acquire);
    lead.rot=Math.PI+.23*(1-brake);
    lead.walk=t<58.25?t*17:null;
    lead.head=[.02,-.14*(1-brake),.07];
    lead.lean=-.14+.27*(1-brake);
    if(t>=58.52){
      lead.lean=-.32;
      const impact=(at)=>blend(at-.20,at)*(1-blend(at+.024,at+.19));
      const first=impact(59.30), second=impact(59.90), third=impact(60.50);
      lead.armL={E:[-.46,.82,.48],W:[-.34,.93, .56+.523*Math.max(first,third)]};
      lead.armR={E:[.46,.78,.47],W:[.26,.80, .52+.563*second]};
    }
  }`);
  patch(player,'headTurn: P.head, walk: P.walk,','headTurn: P.head, lean: P.lean??0, walk: P.walk,');
  patch(player,'const sh = w.shake * 0.12;',`
  if(f>=1527 && f<=1584){
    const [x,,z]=w.hero.pos;
    cam={pos:[x-6.60,2.36,z-1.12],look:[x+.42,2.06,z+.59],fov:65};
  }
  if(f>=1725 && f<=1764){
    cam={pos:${JSON.stringify(doorCamera)}[f-1725],look:${JSON.stringify(target)},fov:64};
  }
  const sh = w.shake * 0.12;`);
};
