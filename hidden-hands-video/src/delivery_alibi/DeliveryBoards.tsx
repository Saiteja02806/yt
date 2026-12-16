// @ts-nocheck
import React, {useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {finaleCameras} from './Finale';
import {BoardScene,VIEWS} from './DeliveryStage';
const root = createRoot(document.getElementById('app')!);

function Camera({req}) {
  const {gl, scene, camera} = useThree();
  useLayoutEffect(() => {
    const [eye, at, fov] = finaleCameras[req.view] ?? VIEWS[req.view] ?? VIEWS.portrait;
    camera.position.set(...eye);
    camera.lookAt(...at);
    Object.assign(camera, {fov, near: 0.024, far: 350});
    camera.updateProjectionMatrix();
    const frame = requestAnimationFrame(() => {
      try {
        const g = gl.getContext();
        const renderer = g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
        if (!renderer.includes('4050')) throw Error(renderer);
        scene.userData.prepareFootage?.();
        gl.render(scene, camera);
        req.resolve([renderer, gl.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]]);
      } catch (e) {
        req.reject(e);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [req]);
  return null;
}

Object.assign(window, {
  shot: (q) =>
    new Promise((resolve, reject) => {
      root.render(
        <div style={{width: q.w, height: q.h}}>
          <Canvas
            key={q.w + 'x' + q.h}
            flat
            dpr={1}
            shadows
            frameloop="never"
            gl={{preserveDrawingBuffer: true, powerPreference: 'high-performance', antialias: true}}
            onCreated={({gl}) => (gl.toneMapping = THREE.NoToneMapping)}
          >
            <BoardScene {...q} />
            <Camera req={{view: q.view, resolve, reject}} />
          </Canvas>
        </div>,
      );
    }),
});
