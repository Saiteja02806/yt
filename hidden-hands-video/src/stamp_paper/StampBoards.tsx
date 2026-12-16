// @ts-nocheck
import React, {useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WeddingLight, PortraitFloor} from '../village/WeddingFinish';
import {StampActor} from './StampCast';
import {BanyanPanchayatSet, MoneylenderDeskSet, StampInspectionSet} from './StampSets';

const root = createRoot(document.getElementById('app')!);

const VIEWS = {
  portrait: [[0, 1.06, 3.05], [0, 0.78, 0], 32],
  panchayat_wide: [[0.05, 1.85, 5.75], [0, 1.08, -0.6], 45],
  daughter_reveal: [[0.15, 1.24, 3.45], [0.05, 0.94, 0.95], 38],
  desk_trap: [[0.18, 1.48, 1.85], [0.02, 0.92, -0.45], 40],
  stamp_flip: [[0, 1.05, 2.25], [0, 1.05, 0], 36],
};

function BoardScene({view, role = 'farmer', angle = 0, face = 'calm', armL = 'rest', armR = 'rest', propR = null}) {
  if (view === 'portrait') {
    return (
      <>
        <WeddingLight studio />
        <PortraitFloor />
        <StampActor id={role} yaw={angle} face={face} armL={armL} armR={armR} propR={propR} />
      </>
    );
  }
  if (view === 'stamp_flip') {
    return <StampInspectionSet />;
  }
  if (view === 'desk_trap') {
    return (
      <>
        <WeddingLight />
        <MoneylenderDeskSet />
        <StampActor id="moneylender" position={[-0.22, 0.10, -1.05]} yaw={12} face="smug" armL="hips" armR="show" />
        <StampActor id="farmer" position={[0.62, 0.0, 0.55]} yaw={152} face="worried" armL="rest" armR="show" />
      </>
    );
  }
  if (view === 'daughter_reveal') {
    return (
      <>
        <WeddingLight />
        <BanyanPanchayatSet />
        <StampActor id="daughter" position={[0.25, 0, 1.05]} yaw={-16} face="determined" armL="hips" armR="point" propR="stamp_back" />
        <StampActor id="moneylender" position={[-0.78, 0, 0.92]} yaw={28} face="shock" armL="hips" armR="rest" />
      </>
    );
  }
  return (
    <>
      <WeddingLight />
      <BanyanPanchayatSet />
      <StampActor id="elder" position={[0, 0.35, -1.12]} yaw={0} face="calm" armL="rest" armR="show" />
      <StampActor id="moneylender" position={[-0.95, 0, 1.05]} yaw={24} face="smug" armL="hips" armR="show" propR="stamp_front" />
      <StampActor id="farmer" position={[0.28, 0, 1.15]} yaw={-18} face="worried" armL="rest" armR="palms" />
      <StampActor id="daughter" position={[0.98, 0, 1.10]} yaw={-28} face="doubt" armL="hips" armR="rest" />
    </>
  );
}

function Camera({req}) {
  const {gl, scene, camera} = useThree();
  useLayoutEffect(() => {
    const [eye, at, fov] = VIEWS[req.view] ?? VIEWS.portrait;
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
