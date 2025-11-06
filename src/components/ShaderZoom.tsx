// src/components/ShaderZoom.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useZoomControls } from "../store/controlsStore";

/**
 * ShaderZoom.tsx
 * - Inlines the vertex + fragment shader strings (no ?raw imports)
 * - Creates a THREE.ShaderMaterial with typed uniforms
 * - Loads two textures and smoothly crossfades between them
 * - Reads speed/direction from Zustand store each frame
 *
 * Copy this file to src/components/ShaderZoom.tsx
 */

// -------------------- shaders (inlined) --------------------
const zoomVert = `
precision mediump float;
attribute vec3 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const zoomFrag = `
precision highp float;
uniform float uTime;
uniform float uSpeed;
uniform float uDirection;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uMix;
uniform vec2 uResolution;
uniform vec2 uPointer;
varying vec2 vUv;

float rand(vec2 co){ return fract(sin(dot(co.xy,vec2(12.9898,78.233))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = rand(i);
  float b = rand(i + vec2(1.0, 0.0));
  float c = rand(i + vec2(0.0, 1.0));
  float d = rand(i + vec2(1.0, 1.0));
  vec2 u = f*f*(3.0-2.0*f);
  return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

vec3 filmic(vec3 x){
  x = max(vec3(0.0), x - 0.004);
  x = (x*(6.2*x+0.5)) / (x*(6.2*x+1.7)+0.06);
  return pow(x, vec3(1.0/1.2));
}

void main(){
  vec2 uv = vUv;
  vec2 center = vec2(0.5, 0.5);
  vec2 p = (uPointer - 0.5) * 0.08;

  float t = uTime * uSpeed * uDirection * 0.2;

  float scaleA = exp(t);
  float scaleB = exp(t + 1.2);
  scaleA = clamp(scaleA, 0.0005, 200.0);
  scaleB = clamp(scaleB, 0.0005, 200.0);

  vec2 uvA = (uv - center - p) / scaleA + center + p * 0.5;
  vec2 uvB = (uv - center - p) / scaleB + center + p * 0.5;

  uvA = fract(uvA);
  uvB = fract(uvB);

  vec3 colA = texture2D(uTexA, uvA).rgb;
  vec3 colB = texture2D(uTexB, uvB).rgb;

  vec3 col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

  float g = (noise(uv * uResolution.xy * 0.2 + uTime * 0.5) - 0.5) * 0.03;
  col += g;

  float dist = distance(uv, center);
  col *= smoothstep(0.8, 0.3, dist);

  col = filmic(col);

  gl_FragColor = vec4(col, 1.0);
}
`;

// -------------------- component --------------------
export default function ShaderZoom(): JSX.Element {
  const { speed, direction } = useZoomControls();

  // material ref
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  // textures state (typed)
  const [texA, setTexA] = useState<THREE.Texture | null>(null);
  const [texB, setTexB] = useState<THREE.Texture | null>(null);
  const [mix, setMix] = useState<number>(0);

  // preload texture URLs (replace with your assets)
  const texUrls = useMemo(
    () => ["/assets/scene-0-mid.webp", "/assets/scene-1-mid.webp"],
    []
  );

  // load textures once
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(texUrls[0], (t) => {
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      setTexA(t);
    });
    loader.load(texUrls[1], (t) => {
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      setTexB(t);
    });
    // cleanup not strictly necessary for TextureLoader in this demo
  }, [texUrls]);

  // create material once
  const material = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: zoomVert,
      fragmentShader: zoomFrag,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: Math.max(0.01, speed) },
        uDirection: { value: direction },
        uTexA: { value: null as THREE.Texture | null },
        uTexB: { value: null as THREE.Texture | null },
        uMix: { value: 0 },
        uResolution: { value: new THREE.Vector2(1024, 512) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      },
      transparent: false,
    });
    return mat;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // create once

  // assign to ref for frame updates
  useEffect(() => {
    materialRef.current = material;
    return () => {
      // dispose material when unmounting
      material.dispose();
    };
  }, [material]);

  // keep textures synced into material uniforms
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uTexA.value = texA ?? null;
  }, [texA]);

  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uTexB.value = texB ?? null;
  }, [texB]);

  // drive a demo mix animation (replace with your scene-sequencer logic)
  useEffect(() => {
    let t = 0;
    const id = window.setInterval(() => {
      t += 1;
      // ping-pong mix 0..1
      setMix((Math.sin(t * 0.05) + 1) / 2);
    }, 50);
    return () => clearInterval(id);
  }, []);

  // update shader uniforms each frame
  function SceneQuad(): JSX.Element {
    // useFrame hook runs each render tick
    useFrame(({ clock, size, mouse }) => {
      if (!materialRef.current) return;
      const mat = materialRef.current;
      mat.uniforms.uTime.value = clock.elapsedTime;
      mat.uniforms.uSpeed.value = Math.max(0.01, speed);
      mat.uniforms.uDirection.value = direction;
      mat.uniforms.uMix.value = mix;
      mat.uniforms.uResolution.value.set(size.width, size.height);

      // convert react-three-fiber mouse (-1..1) to normalized pointer (0..1)
      const px = (mouse.x + 1) / 2;
      const py = 1 - (mouse.y + 1) / 2;
      mat.uniforms.uPointer.value.set(px, py);
    });
    // the mesh uses the custom material instance
    return (
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <primitive object={materialRef.current ?? material} attach="material" />
      </mesh>
    );
  }

  return (
    <Canvas style={{ position: "fixed", inset: 0, zIndex: 0 }}>
      <SceneQuad />
    </Canvas>
  );
}
