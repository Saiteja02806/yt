// @ts-nocheck
import React, {useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as T from 'three';
import {SCDesign, SC_VIEWS} from './StolenCoins';

const root = createRoot(document.getElementById('app')!);

function Camera({req}) {
  const {gl, scene, camera} = useThree();
  useLayoutEffect(() => {
    const {view, resolve, reject} = req;
    const [eye, at, fov] = SC_VIEWS[view] ?? SC_VIEWS.portrait;
    camera.position.set(...eye);
    camera.lookAt(...at);
    Object.assign(camera, {fov, near: 0.024, far: 350});
    camera.updateProjectionMatrix();
    const frame = requestAnimationFrame(() => {
      try {
        const g = gl.getContext();
        const renderer = g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
        if (!renderer.includes('4050')) throw Error(renderer);
        gl.render(scene, camera);
        resolve([renderer, gl.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]]);
      } catch (e) {
        reject(e);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [req]);
  return null;
}

Object.assign(window, {
  shot: ({view, role, angle, w, h}) =>
    new Promise((resolve, reject) => {
      root.render(
        <div style={{width: w, height: h}}>
          <Canvas
            key={w + 'x' + h}
            flat
            dpr={1}
            shadows
            frameloop="never"
            gl={{preserveDrawingBuffer: true, powerPreference: 'high-performance', antialias: true}}
            onCreated={({gl}) => (gl.toneMapping = T.NoToneMapping)}
          >
            <SCDesign view={view} role={role} angle={angle} />
            <Camera req={{view, resolve, reject}} />
          </Canvas>
        </div>,
      );
    }),
});
