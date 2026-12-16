// @ts-nocheck
// Shows which GPU the render browser's WebGL is using (for checking renders run on the NVIDIA card).
import React from 'react';
import {AbsoluteFill} from 'remotion';
export const GpuCheck = () => {
  let info = 'no webgl';
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    info = (ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) + ' | ' + gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  } catch (e) {
    info = 'error ' + e;
  }
  console.log('GPU_INFO ' + info);
  return <AbsoluteFill style={{background: 'white', fontSize: 28, padding: 30}}>{info}</AbsoluteFill>;
};
