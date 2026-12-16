const {dolly,EASE}=require('../../../../episode-12-fram/visual-polish-review/cinecode-trial/vendor/cinecode/starter/camera.mjs');

// Compose in the existing Y-up scene. Only the camera changes, so the tested
// foot placements and the positions of the heroine, bag, and door stay intact.
function dollyFrames(start,target,count,travel){
  const distance=Math.hypot(...start.map((value,i)=>value-target[i]));
  return Array.from({length:count},(_,frame)=>
    dolly(start,target,EASE.inOut(frame/(count-1)),distance,distance-travel));
}

module.exports.firstFrame=1482;
module.exports.lastFrame=1781;
module.exports.cameraCode=`
  let cam=performanceRig.escapeCamera(t,w,ShortPL_SHOTS[si][1](t,w));
  if(f>=1526 && f<=1585){
    const [x,,z]=w.hero.pos;
    const offsets=${JSON.stringify(dollyFrames([-4.9,1.37,-.73],[0,1.74,-.13],60,.32))};
    const [dx,y,dz]=offsets[f-1526];
    cam={pos:[x+dx,y,z+dz],look:[x,1.86,z-.13],fov:62};
  }
  if(f>=1690 && f<=1719){
    const positions=${JSON.stringify(dollyFrames([.34,2.76,-3.06],[-.04,2.72,-.44],30,.12))};
    cam={pos:positions[f-1690],look:[-.04,2.72,-.44],fov:76};
  }`;
