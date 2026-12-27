'use client';

import React, { Suspense, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { LAYER_IDS, SYSTEM_IDS, type LayerId, type SystemId } from '@/platform/registry/types';
import { ATLAS, BODY_LAYERS, LAYERS_OF_SYSTEM, PART_BY_KEY, PART_COLOR, PART_OPACITY, SYSTEM_ANCHOR, layerUrl, type LayerSet } from './atlasData';

export type AtlasView = 'front' | 'back' | 'left' | 'right';
export interface BodySceneApi { view: (v: AtlasView) => void; zoom: (factor: number) => void }
/** screen position of each system's anchor, in CSS pixels inside the canvas (written every rendered frame) */
export type AnchorScreen = Record<SystemId, { x: number; y: number }>;

const FOV = 26;
/** how far back the camera sits so the whole body fits between the label columns of a canvas this shape */
function homeDistance(width: number, height: number, body: number): number {
  const t = Math.tan((FOV * Math.PI) / 360);
  const aspect = width / Math.max(1, height);
  // the labels take a column on each side: the body gets the middle 40 % of a narrow canvas, more of a wide one
  const share = width < 520 ? 0.4 : 0.5;
  return Math.max((body * 1.12) / (2 * t), 0.72 / share / (2 * t * aspect));
}
const GREY = new THREE.Color('#3b4252');

/** which part of the model a clicked mesh is: the nearest named node that the manifest lists */
function partKeyOf(layer: LayerId, o: THREE.Object3D | null): string | undefined {
  for (let p = o; p; p = p.parent) if (PART_BY_KEY[`${layer}/${p.name}`]) return `${layer}/${p.name}`;
  return undefined;
}

function Layer({ id, focus, skinGhost, onPick }: { id: LayerId; focus: SystemId | null; skinGhost: boolean; onPick: (s: SystemId, part?: string) => void }) {
  const gltf = useGLTF(layerUrl(id));
  const invalidate = useThree((s) => s.invalidate);
  // one material per part, so a system can be lit or dimmed on its own
  const parts = useMemo(() => {
    const out: { mesh: THREE.Mesh; base: THREE.Color; mat: THREE.MeshStandardMaterial; opacity: number }[] = [];
    gltf.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const key = partKeyOf(id, mesh) ?? '';
      const base = new THREE.Color(PART_COLOR[key] ?? '#b0b0b0');
      if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: base.clone(), roughness: 0.62, metalness: 0.02, });
      mesh.material = mat;
      out.push({ mesh, base, mat, opacity: PART_OPACITY[key] ?? 1 });
    });
    return out;
  }, [gltf, id]);

  useEffect(() => {
    const lit = focus ? LAYERS_OF_SYSTEM[focus].indexOf(id) >= 0 : false;
    const ghost = id === 'integumentary' && skinGhost;
    parts.forEach(({ mesh, base, mat, opacity }) => {
      mat.color.copy(base);
      mat.emissive.set('#000000');
      if (focus && lit) mat.emissive.copy(base).multiplyScalar(0.35);
      else if (focus) mat.color.lerp(GREY, 0.6);
      // see-through parts (the lungs) are drawn after the solid ones and before the ghosted skin
      const glass = opacity < 1;
      mat.transparent = ghost || glass;
      mat.opacity = ghost ? (lit ? 0.4 : 0.13) : opacity;
      mat.depthWrite = !ghost;
      mesh.renderOrder = ghost ? 10 : glass ? 5 : 0;
      // a see-through skin must not swallow the click meant for the organ under it
      mesh.raycast = ghost ? () => undefined : THREE.Mesh.prototype.raycast;
      mat.needsUpdate = true;
    });
    invalidate();
  }, [parts, focus, skinGhost, id, invalidate]);

  useEffect(() => () => { parts.forEach(({ mat }) => mat.dispose()); }, [parts]);

  return (
    <primitive
      object={gltf.scene}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onPick(id, partKeyOf(id, e.object)); }}
    />
  );
}

function Rig({ api, anchors, onFrame }: { api: React.Ref<BodySceneApi>; anchors: React.MutableRefObject<AnchorScreen>; onFrame: () => void }) {
  const TARGET = useMemo(() => new THREE.Vector3(0, ATLAS.height / 2, 0), []);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null;
  const v = useMemo(() => new THREE.Vector3(), []);

  const home = homeDistance(size.width, size.height, ATLAS.height);
  // a new canvas shape (first layout, a turned phone) frames the body again from the front
  useEffect(() => {
    camera.position.set(TARGET.x, TARGET.y, TARGET.z + home);
    if (controls) { controls.target.copy(TARGET); controls.update(); }
    invalidate();
  }, [home, camera, controls, invalidate, TARGET]);

  useImperativeHandle(api, () => ({
    view: (name) => {
      const dir = name === 'front' ? [0, 0, 1] : name === 'back' ? [0, 0, -1] : name === 'left' ? [1, 0, 0] : [-1, 0, 0];
      camera.position.set(TARGET.x + dir[0] * home, TARGET.y, TARGET.z + dir[2] * home);
      if (controls) { controls.target.copy(TARGET); controls.update(); }
      invalidate();
    },
    zoom: (factor) => {
      const target = controls ? controls.target : TARGET;
      const offset = camera.position.clone().sub(target);
      const len = THREE.MathUtils.clamp(offset.length() * factor, 0.5, 12);
      camera.position.copy(target).add(offset.setLength(len));
      controls?.update();
      invalidate();
    },
  }), [camera, controls, invalidate, home, TARGET]);

  useFrame(() => {
    SYSTEM_IDS.forEach((id) => {
      const a = SYSTEM_ANCHOR[id];
      v.set(a[0], a[1], a[2]).project(camera);
      anchors.current[id] = { x: (v.x * 0.5 + 0.5) * size.width, y: (-v.y * 0.5 + 0.5) * size.height };
    });
    onFrame();
  });
  return null;
}

/**
 * The 3D body. Renders on demand (only when something moves), so it costs nothing while the learner reads.
 * Drag to turn, pinch or scroll to zoom, two fingers or right-drag to move; clicking a part picks its system and
 * names the part.
 */
export default function BodyScene({ layers, focus, onPick, api, anchors, onFrame, label }: {
  layers: LayerSet; focus: SystemId | null; onPick: (s: SystemId, part?: string) => void;
  api: React.Ref<BodySceneApi>; anchors: React.MutableRefObject<AnchorScreen>; onFrame: () => void; label: string;
}) {
  const on = LAYER_IDS.filter((id) => layers[id] && BODY_LAYERS.indexOf(id) >= 0);
  const skinGhost = on.length > 1;
  const lost = useRef(false);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.05, far: 60, position: [0, ATLAS.height / 2, 4.3] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-label={label}
      role="img"
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost.current = true; });
      }}
    >
      <color attach="background" args={['#0b1220']} />
      <hemisphereLight args={['#ffffff', '#3a4660', 1.15]} />
      <directionalLight position={[2.5, 3.5, 4]} intensity={1.6} />
      <directionalLight position={[-3, 2, -3]} intensity={0.7} />
      <directionalLight position={[0, -2, 2]} intensity={0.25} />
      {on.map((id) => (
        <Suspense key={id} fallback={null}>
          <Layer id={id} focus={focus} skinGhost={skinGhost} onPick={onPick} />
        </Suspense>
      ))}
      <OrbitControls
        makeDefault
        target={[0, ATLAS.height / 2, 0]}
        enableDamping={false}
        minDistance={0.5}
        maxDistance={12}
        rotateSpeed={0.8}
        zoomSpeed={0.9}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI - 0.15}
      />
      <Rig api={api} anchors={anchors} onFrame={onFrame} />
    </Canvas>
  );
}
