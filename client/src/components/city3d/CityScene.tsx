import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { CityBuildings } from './CityBuildings';
import { CityCamera } from './CityCamera';
import { CityLighting } from './CityLighting';
import { CityRoads } from './CityRoads';

interface CitySceneProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  markers: DemoCivicMarker[];
  onSelectNeighborhood: (id: string) => void;
  onSelectMarker: (marker: DemoCivicMarker) => void;
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('webgl2'))
    );
  } catch {
    return false;
  }
}

function AnimatedBeacon({
  position,
  color,
  active,
  reducedMotion,
  onClick,
}: {
  position: [number, number, number];
  color: string;
  active: boolean;
  reducedMotion: boolean;
  onClick: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current || reducedMotion) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 2.6) * 0.18;
    ringRef.current.scale.set(s, s, 1);
  });

  return (
    <group position={position}>
      <mesh
        position={[0, 1.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <cylinderGeometry args={[0.07, 0.07, 2.6, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1.4 : 0.7} />
      </mesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.45, 0.65, 24]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.85 : 0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function CityScene({
  neighborhoods,
  selectedNeighborhood,
  markers,
  onSelectNeighborhood,
  onSelectMarker,
}: CitySceneProps) {
  const webglAvailable = useMemo(() => isWebGLSupported(), []);
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  if (!webglAvailable) {
    return (
      <div className="h-[440px] sm:h-[500px] lg:h-[540px] rounded-2xl border border-white/10 bg-[#060913] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-lg font-semibold text-[#F8FAFC]">
          3D WebGL Fallback Active
        </p>
        <p className="mt-2 text-sm text-[#94A3B8] max-w-md">
          WebGL hardware acceleration is unavailable in this browser. Switch to the 2D Map View
          to explore Visakhapatnam corridors and demonstration markers.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-[440px] sm:h-[500px] lg:h-[540px] w-full rounded-2xl overflow-hidden bg-[#060913]">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [12, 11, 14], fov: 45, near: 0.1, far: 80 }}
      >
        <CityLighting />
        <CityRoads />
        <CityBuildings />

        {neighborhoods.map((n) => {
          const isSelected = selectedNeighborhood?.id === n.id;
          return (
            <AnimatedBeacon
              key={n.id}
              position={[n.sceneOffset[0], 0, n.sceneOffset[1]]}
              color={isSelected ? '#00F0FF' : '#8B5CF6'}
              active={isSelected}
              reducedMotion={reducedMotion}
              onClick={() => onSelectNeighborhood(n.id)}
            />
          );
        })}

        {markers.slice(0, 12).map((m, idx) => {
          const parent = neighborhoods.find((n) => n.id === m.neighborhoodId);
          const base = parent?.sceneOffset ?? [0, 0];
          const angle = (idx * 1.4) % (Math.PI * 2);
          const px = base[0] + Math.cos(angle) * 1.3;
          const pz = base[1] + Math.sin(angle) * 1.3;
          const color = ISSUE_CATEGORY_META[m.category].color;

          return (
            <mesh
              key={m.id}
              position={[px, 0.45, pz]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectMarker(m);
              }}
            >
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.85} />
            </mesh>
          );
        })}

        <CityCamera selectedNeighborhood={selectedNeighborhood} reducedMotion={reducedMotion} />
      </Canvas>

      {/* Honest Procedural 3D Notice + Active Corridor HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="px-3 py-1.5 rounded-xl bg-[#0D1326]/90 backdrop-blur-md border border-[#8B5CF6]/40 text-[11px] font-mono-telemetry text-[#F8FAFC]">
          Illustrative Procedural 3D City · Not a Real-World Digital Twin
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-[#0D1326]/85 backdrop-blur-md border border-[#00F0FF]/35 text-[11px] font-mono-telemetry text-[#00F0FF]">
          {selectedNeighborhood ? `Focus: ${selectedNeighborhood.name}` : 'Drag to Orbit · Scroll to Zoom'}
        </span>
      </div>
    </div>
  );
}
