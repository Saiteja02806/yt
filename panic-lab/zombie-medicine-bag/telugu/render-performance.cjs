// Serve the already-compiled, matching Panic Lab scene locally for this Telugu render.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'../../..');
const archive=path.join(root,'episode-12-fram/_bundle');
const three=path.join(root,'hidden-hands-video/src/three');
const {openBrowser,selectComposition,renderStill,renderMedia}=require(path.join(root,'hidden-hands-video/node_modules/@remotion/renderer'));
const warp=JSON.parse(fs.readFileSync(path.join(three,'pl_te_warp.json')));
const review=path.join(__dirname,'performance-review');
fs.mkdirSync(review,{recursive:true});
const directedTrial=process.argv.includes('--camera-skill');
const actionTrial=directedTrial||process.argv.includes('--cinecode-action');
const cinecode=actionTrial||process.argv.includes('--cinecode-chase');
let script=fs.readFileSync(path.join(archive,'bundle.js'),'utf8');
function patch(scope,old,replacement){
  const i=script.indexOf(scope), n=script.indexOf(old,i);
  if(i<0 || n<0)throw Error('Missing archive anchor '+old);
  script=script.slice(0,n)+replacement+script.slice(n+old.length);
}
const cast='const PanicToon =', world='const World = ({ t })', player='const ShortPL =';
const shared=fs.readFileSync(path.join(three,'plEscapeMotion.mjs'),'utf8').replaceAll('export function','function');
patch(cast,cast,'const performanceRig=(()=>{'+shared+';return {escapePose,escapeCamera,escapeDoor,escapeLeg,escapeHip,escapePhoneRotation}})();\n'+cast);
patch(cast,'drag = 0, t = 0','drag = 0, t = 0, motion=null, held=null');
patch(cast,'const bob = walk','const bob = motion ? performanceRig.escapeHip(motion)-leg : walk');
patch(cast,'const trail = zombie','if(motion)return performanceRig.escapeLeg(react.createElement,toon3d_Part,g,s,motion);const trail = zombie');
patch(cast,'L.blanket && /* @__PURE__ */ react.createElement(Blanket','held, L.blanket && /* @__PURE__ */ react.createElement(Blanket');
patch(world,'const hero = heroPose(t);','const hero = performanceRig.escapePose(t,heroPose(t));');
patch(world,'const ringing = t > 29.76',`if(t>=21.27 && t<27.84){
    if(t<25.6)phonePos=ShortPL_add(inHand,[0,.29,.04]);
    else{const k=ShortPL_clamp((t-25.6)/(27.84-25.6));
      phonePos=lerpV(ShortPL_add(WINDOW_SPOT,[.96,ShortPL_LEG+1.33+.29,1.01]),PHONE_LAND,k);
      phonePos[1]+=12*Math.sin(Math.PI*k);phoneRot=performanceRig.escapePhoneRotation(t);}}
  const ringing = t > 29.76`);
patch(world,'return { hero, door,','return { hero, door:performanceRig.escapeDoor(t,door),');
patch(player,'storyTime(f / ShortPL_FPS)',`storyTime((tt=>{
  const knots=${JSON.stringify(warp.knots)};
  for(let i=1;i<knots.length;i++){const [a,ea]=knots[i-1],[b,eb]=knots[i];if(tt<=b)return ea+(eb-ea)*Math.max(0,(tt-a)/(b-a));}
  return knots[knots.length-1][1]-.001;})(f/30))`);
patch(player,'const cam = ShortPL_SHOTS[si][1](t, w);','const cam=performanceRig.escapeCamera(t,w,ShortPL_SHOTS[si][1](t,w));');
if(cinecode){
  const {cameraCode}=require('./cinecode-trial/chase-camera.cjs');
  patch(player,'const cam=performanceRig.escapeCamera(t,w,ShortPL_SHOTS[si][1](t,w));',cameraCode);
  if(actionTrial)require('./cinecode-trial/chase-action.cjs')(patch,player,world);
  if(directedTrial)require('./cinecode-trial/directed-camera.cjs')(patch,player);
}
patch(player,'const inFlashback = w.flash;',`const handBag=H.carry && t>=41.50, handPhone=H.phone;
  const held=handBag||handPhone?react.createElement("group",{position:H.armR.W},
    handPhone?react.createElement(Phone,{position:[0,.29,.04],rotation:[.12,0,0],label:phoneLabel(t)}):
      react.createElement("group",{rotation:[H.bagPitch??-H.lean,H.bagYaw??0,0]},
        react.createElement(MedBag,{position:[0,-.81,0],rotation:[0,0,0]}))):null;
  const inFlashback = w.flash;`);
patch(player,'H.carry && H.visible','H.carry && !handBag && H.visible');
patch(player,'look: H.look,','look: H.look, motion:H.motion, held,');
patch(player,'(H.phone || t >= 25.6)','(!handPhone && H.phone || t >= 25.6)');
patch(player,'scale: t < 25.6 ? 1 : 1.7','scale: 1+.7*ShortPL_seg(t,25.6,26.5)');
patch('const RemotionRoot =','id: "ShortPL", component: ShortPL, durationInFrames: PL_FRAMES',
  'id:"ShortPLTe",component:ShortPL,durationInFrames:'+Math.ceil(warp.end*30));
for(const [from,to] of [['const ELITE = loadFont().fontFamily;','const ELITE="Courier New";'],
  ['const kit_OSWALD = Oswald_loadFont().fontFamily;','const kit_OSWALD="Arial";'],
  ['const INTER = Inter_loadFont().fontFamily;','const INTER="Arial";']])script=script.replace(from,to);
const server=http.createServer((req,res)=>{
  const rel=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  const file=path.resolve(archive,rel);
  if(!file.startsWith(archive+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');
  res.end(rel==='bundle.js'?script:fs.readFileSync(file));
});
async function main(){
  await new Promise((ok,fail)=>{server.on('error',fail);server.listen(0,'127.0.0.1',ok)});
  const options={serveUrl:'http://127.0.0.1:'+server.address().port,browserExecutable:'C:/Program Files/Google/Chrome/Application/chrome.exe',
    chromiumOptions:{gl:'angle'},inputProps:{withAudio:false,withCaptions:false},timeoutInMilliseconds:120000};
  const browser=await openBrowser('chrome',options);
  try{
    options.puppeteerInstance=browser;
    const composition=await selectComposition({...options,id:'ShortPLTe'});
    const sprint=process.argv.includes('--sprint');
    const chaseOnly=sprint||process.argv.includes('--escape');
    const frames=process.argv.slice(2).filter(x=>!x.startsWith('--')).map(Number);
    const destination=cinecode?path.join(__dirname,'cinecode-trial'):review;
    if(frames.length){
      for(const frame of frames){await renderStill({...options,composition,frame,scale:.40,
        output:path.join(destination,(directedTrial?'directed-':actionTrial?'action-':'pose-')+frame+'.png')});console.log('Frame',frame);}
    }else if(cinecode){
      const {firstFrame,lastFrame}=require('./cinecode-trial/chase-camera.cjs');
      await renderMedia({...options,composition,codec:'h264',scale:2/3,colorSpace:'bt709',
        imageFormat:'jpeg',jpegQuality:95,crf:14,pixelFormat:'yuv420p',concurrency:1,
        muted:true,frameRange:[firstFrame,lastFrame],outputLocation:path.join(destination,directedTrial?'camera-skill-picture.mp4':actionTrial?'chase-action-picture.mp4':'chase-picture.mp4')});
    }else{
      for(const [start,end] of (chaseOnly?[[1055,1870]]:[[628,885],[1055,1870]])){
        await renderMedia({...options,composition,codec:'h264',colorSpace:'default',imageFormat:'jpeg',jpegQuality:94,crf:16,
          pixelFormat:'yuv420p',x264Preset:'fast',concurrency:3,muted:true,frameRange:[start,end],outputLocation:path.join(review,(sprint?'sprint-shot-':start===1055?'final-shot-':'shot-')+start+'.mp4')});
        console.log('Rendered',start,end);
      }
    }
  }finally{await browser.close({silent:true});server.close();}
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
