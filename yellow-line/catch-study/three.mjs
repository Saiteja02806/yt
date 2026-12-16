import * as THREE from 'three';
import { pass, uniform } from 'three/tsl';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RectAreaLightTexturesLib } from 'three/addons/lights/RectAreaLightTexturesLib.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';

const response = await fetch('./scene.json');
if (!response.ok) throw new Error(`Scene manifest failed: ${response.status}`);
const manifest = await response.json();
const renderer = new THREE.WebGPURenderer({
  antialias: true, alpha: false, powerPreference: 'high-performance'
});
await renderer.init();
renderer.setPixelRatio(1);
renderer.setSize(manifest.width, manifest.height);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 0.80;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101820);
scene.environmentIntensity = .11;
const lighting = new EXRLoader().setDataType(THREE.FloatType).loadAsync('./lighting.exr');
const source = new GLTFLoader().loadAsync('./catch.glb');
const [environment, asset] = await Promise.all([lighting, source]);
environment.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = environment;
scene.add(asset.scene);
asset.scene.traverse(object => {
  if (object.isMesh) {
    object.castShadow = true;
    object.receiveShadow = true;
    object.frustumCulled = false;
  }
});

const materialPatterns = new Map([
  ['Weathered shipping panels',['grain',1.0]],
  ['Old wall panels',['aggregate',1.3]],
  ['Sage grey powdercoat',['aggregate',1.7]],
  ['Trolley | oxidized aqua steel',['aggregate',1.3]],
  ['Burnt orange | worn hard-hat shell',['aggregate',1.1]],
]);
const patternLookups = {};
for (const type of ['grain','aggregate']) {
  const map = await new THREE.TextureLoader().loadAsync(`./${type}.jpg`);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  patternLookups[type]=map;
}
const styled = new Set();
asset.scene.traverse(object=>{
  if (!object.isMesh) return;
  const multiple=Array.isArray(object.material);
  const materials=[object.material].flat().map(material=>{
    const pattern=materialPatterns.get(material.name);
    if (pattern && !object.geometry.hasAttribute('uv')) {
      const untextured=material.clone();
      untextured.map=null;
      return untextured;
    }
    if (material.name==='Plant Operator.male_casualsuit01' && !styled.has(material)) {
      material.color.multiplyScalar(.70);
      styled.add(material);
    }
    if (pattern && !styled.has(material)) {
      const [type,repeat]=pattern;
      material.map=patternLookups[type].clone();
      material.map.repeat.set(repeat,repeat);
      material.map.needsUpdate=true;
      material.color.multiplyScalar(1.33);
      styled.add(material);
    }
    return material;
  });
  object.material=multiple?materials:materials[0];
});

const xyz = ([x,y,z]) => new THREE.Vector3(x,z,-y);
THREE.RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init());
for (const light of manifest.lighting) {
  const { name, color: rgb, watts, kind, pos, target, size, angle } = light;
  const color = new THREE.Color().setRGB(...rgb);
  if (kind === 'AREA') {
    const length = size*.90;
    const area = new THREE.RectAreaLight(color, watts/(Math.PI*length*length)*1.29, length, length);
    area.name = name;
    area.position.copy(xyz(pos));
    area.lookAt(xyz(target));
    scene.add(area);
    continue;
  }
  const spot = new THREE.SpotLight(color,watts*1.02,21,angle/2,.55,2);
  spot.name = name;
  spot.position.copy(xyz(pos));
  spot.target.position.copy(xyz(target));
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048,2048);
  spot.shadow.camera.near = .13;
  spot.shadow.camera.far = 18;
  spot.shadow.bias = -.00015;
  spot.shadow.normalBias = .006;
  spot.shadow.radius = 2.0;
  scene.add(spot, spot.target);
}

const mixer = new THREE.AnimationMixer(asset.scene);
for (const clip of asset.animations) {
  const action = mixer.clipAction(clip);
  action.setLoop(THREE.LoopOnce, 1);
  action.clampWhenFinished = true;
  action.play();
}
const camera = new THREE.PerspectiveCamera(manifest.fov, manifest.width/manifest.height,.055,55);
const fx = new URLSearchParams(location.search).get('fx') !== 'off';
let pipeline, focus;
if (fx) {
  pipeline = new THREE.RenderPipeline(renderer);
  const picture = pass(scene,camera);
  focus = uniform(3.5);
  pipeline.outputNode = dof(picture.getTextureNode('output'),picture.getViewZNode(),
                            focus,uniform(2.2),uniform(1.4));
}
const trolley = asset.scene.getObjectByName('Trolley__animated_chassis')
  ?? asset.scene.getObjectByProperty('name', 'Trolley | animated chassis')
  ?? asset.scene.children.find(item => /Trolley.*animated/.test(item.name));
let head, leftAnkle, rightAnkle, leftWrist, rightWrist, figure = 0;
asset.scene.traverse(object => {
  if (object.isSkinnedMesh) figure += 1;
  if (!object.isBone) return;
  if (object.name === 'head') head = object;
  if (object.name === 'footL') leftAnkle = object;
  if (object.name === 'footR') rightAnkle = object;
  if (object.name === 'wristL') leftWrist = object;
  if (object.name === 'wristR') rightWrist = object;
});
if (!head || !leftAnkle || !rightAnkle || !leftWrist || !rightWrist || !trolley || !figure) {
  throw new Error(`Missing performance targets. ${[head,leftAnkle,rightAnkle,leftWrist,rightWrist,trolley,figure].map(Boolean)}`);
}

// Add the short-range occlusion the area lights produce natively in Cycles.
const occlusionCanvas=document.createElement('canvas');
occlusionCanvas.width=occlusionCanvas.height=128;
const ink=occlusionCanvas.getContext('2d');
const gradient=ink.createRadialGradient(64,64,0,64,64,64);
gradient.addColorStop(0,'rgba(3,7,9,0.98)');
gradient.addColorStop(.43,'rgba(3,7,9,0.81)');
gradient.addColorStop(.77,'rgba(3,7,9,0.34)');
gradient.addColorStop(1,'rgba(3,7,9,0)');
ink.fillStyle=gradient;
ink.fillRect(0,0,128,128);
const contactTexture=new THREE.CanvasTexture(occlusionCanvas);
contactTexture.colorSpace=THREE.SRGBColorSpace;
function contactPatch(width,length) {
  const material=new THREE.MeshBasicMaterial({map:contactTexture,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const patch=new THREE.Mesh(new THREE.PlaneGeometry(width,length),material);
  patch.rotation.x=-Math.PI/2;
  patch.renderOrder=1;
  scene.add(patch);
  return patch;
}
const bootShadows=[contactPatch(.225,.395),contactPatch(.225,.395)];
const trolleyShadows=[
  {dx:-.309,dy:-.48},{dx:.309,dy:-.48},{dx:-.309,dy:.48},{dx:.309,dy:.48},
].map(point=>({...point,patch:contactPatch(.19,.21)}));

function world(object) {
  const p = object.getWorldPosition(new THREE.Vector3());
  return [p.x,-p.z,p.y];
}
function renderFrame(frame) {
  const eye = manifest.cameras[frame-1];
  camera.position.copy(xyz(eye.pos));
  camera.lookAt(xyz(eye.target));
  if (focus) focus.value = eye.focus;
  // Blender's GLB stores the first frame at 1/fps.
  mixer.setTime(frame/manifest.fps);
  scene.updateMatrixWorld(true);
  const shoes=[leftAnkle,rightAnkle];
  for(let i=0;i<shoes.length;i++){
    const where=shoes[i].getWorldPosition(new THREE.Vector3());
    const patch=bootShadows[i];
    patch.position.set(where.x,.003,where.z-.08);
    const contact=1-THREE.MathUtils.smoothstep(where.y,.095,.22);
    patch.material.opacity=.27*contact;
  }
  const cart=trolley.getWorldPosition(new THREE.Vector3());
  for(const {dx,dy,patch} of trolleyShadows){
    patch.position.set(cart.x+dx,.003,cart.z-dy);
    patch.material.opacity=.20;
  }
  if (pipeline) pipeline.render();
  else renderer.render(scene,camera);
  return { frame, trolley:world(trolley), head:world(head), feet:{L:world(leftAnkle),R:world(rightAnkle)},
           wrists:{L:world(leftWrist),R:world(rightWrist)} };
}
window.catchStudy={
  renderFrame,
  ready: true,
  renderer: renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2 backend',
  revision: THREE.REVISION,
  clips:asset.animations.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length})),
};
renderFrame(1);
