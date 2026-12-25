import { useEffect, useImperativeHandle, useMemo, useRef, forwardRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META, ISSUE_STATUS_META } from '../../utils/geoDemoData';

export interface TwinLayerState {
  issues: boolean;
  traffic: boolean;
  weather: boolean;
  pollution: boolean;
  infrastructure: boolean;
}

export interface TwinCameraHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  rotateLeft: () => void;
  rotateRight: () => void;
  toggleTilt: () => void;
  resetView: () => void;
}

interface TwinHologramCanvasProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  markers: DemoCivicMarker[];
  selectedMarker: DemoCivicMarker | null;
  layers: TwinLayerState;
  autoRotate: boolean;
  weatherCondition: string;
  aqiValue: number | null;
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

const BUILDING_ACCENTS = ['#0F172A', '#1E293B', '#111827', '#0B132B'];
const ROOF_GLOW_COLORS = ['#00F0FF', '#8B5CF6', '#10B981', '#38BDF8'];

/**
 * Procedural 3D Visakhapatnam skyline with midnight-dark structures & neon roof highlights.
 * Illustrative 3D representation positioned around pilot neighborhood offsets.
 */
function HologramBuildings({ neighborhoods }: { neighborhoods: PilotNeighborhood[] }) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  const specs = useMemo(() => {
    const list: Array<{ x: number; z: number; w: number; d: number; h: number; glow: string }> = [];
    neighborhoods.forEach((n, nIdx) => {
      const [cx, cz] = n.sceneOffset;
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2 + nIdx * 0.4;
        const radius = 0.9 + ((i * 17) % 10) * 0.24;
        const x = cx + Math.cos(angle) * radius;
        const z = cz + Math.sin(angle) * radius;
        // Keep buildings west of the curved Bay of Bengal shoreline
        if (x > 9.4) continue;
        const seed = Math.abs(Math.sin(x * 14.3 + z * 29.7) * 43758.5) % 1;
        const h = 0.7 + seed * 3.4;
        const w = 0.38 + seed * 0.32;
        const d = 0.38 + ((seed * 5) % 1) * 0.32;
        const glow = ROOF_GLOW_COLORS[(i + nIdx) % ROOF_GLOW_COLORS.length];
        list.push({ x, z, w, d, h, glow });
      }
    });
    // Central urban core infill
    for (let gx = -5; gx <= 6; gx += 1.7) {
      for (let gz = -5; gz <= 5; gz += 1.7) {
        if (Math.abs(gx) < 0.8 || Math.abs(gz) < 0.8) continue;
        const seed = Math.abs(Math.sin(gx * 9.1 + gz * 21.4) * 19384.2) % 1;
        if (seed < 0.35) continue;
        const h = 0.6 + seed * 2.6;
        list.push({
          x: gx,
          z: gz,
          w: 0.45,
          d: 0.45,
          h,
          glow: ROOF_GLOW_COLORS[Math.floor(seed * 4) % 4],
        });
      }
    }
    return list;
  }, [neighborhoods]);

  useEffect(() => {
    const body = bodyRef.current;
    const cap = capRef.current;
    if (!body || !cap) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    specs.forEach((b, idx) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      body.setMatrixAt(idx, dummy.matrix);
      color.set(BUILDING_ACCENTS[idx % BUILDING_ACCENTS.length]);
      body.setColorAt(idx, color);

      dummy.position.set(b.x, b.h + 0.04, b.z);
      dummy.scale.set(b.w * 0.92, 0.07, b.d * 0.92);
      dummy.updateMatrix();
      cap.setMatrixAt(idx, dummy.matrix);
      color.set(b.glow);
      cap.setColorAt(idx, color);
    });
    body.instanceMatrix.needsUpdate = true;
    cap.instanceMatrix.needsUpdate = true;
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    if (cap.instanceColor) cap.instanceColor.needsUpdate = true;
  }, [specs]);

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, specs.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.35} metalness={0.8} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, specs.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/**
 * Glowing coastal geography, arterial road network, and simulated traffic/infrastructure overlays.
 */
function CoastalGeographyAndRoads({
  showTraffic,
  showInfrastructure,
  reducedMotion,
}: {
  showTraffic: boolean;
  showInfrastructure: boolean;
  reducedMotion: boolean;
}) {
  const waveRef = useRef<THREE.Mesh>(null);
  const pulse1Ref = useRef<THREE.Mesh>(null);
  const pulse2Ref = useRef<THREE.Mesh>(null);

  const coastCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(10.5, 0.05, -14),
        new THREE.Vector3(9.4, 0.05, -6),
        new THREE.Vector3(8.8, 0.05, 0),
        new THREE.Vector3(9.6, 0.05, 6),
        new THREE.Vector3(11.2, 0.05, 14),
      ]),
    []
  );

  const coastTubeGeo = useMemo(() => new THREE.TubeGeometry(coastCurve, 64, 0.06, 8, false), [coastCurve]);

  const corridor1 = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7.5, 0.06, 4.8), // Gajuwaka
        new THREE.Vector3(-3.2, 0.06, 1.5),
        new THREE.Vector3(0.5, 0.06, -1.5), // Dwaraka Nagar
        new THREE.Vector3(5.5, 0.06, 2.5), // RK Beach
      ]),
    []
  );

  const corridor2 = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(5.5, 0.06, 2.5), // RK Beach
        new THREE.Vector3(7.2, 0.06, -0.8), // Beach Road
        new THREE.Vector3(6.2, 0.06, -4.5), // MVP Colony
        new THREE.Vector3(0.5, 0.06, -1.5), // Dwaraka Nagar
      ]),
    []
  );

  const road1Geo = useMemo(() => new THREE.TubeGeometry(corridor1, 48, 0.055, 8, false), [corridor1]);
  const road2Geo = useMemo(() => new THREE.TubeGeometry(corridor2, 48, 0.055, 8, false), [corridor2]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (waveRef.current) {
      const mat = waveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + Math.sin(t * 1.8) * 0.12;
    }
    if (showTraffic && pulse1Ref.current && pulse2Ref.current) {
      const p1 = corridor1.getPointAt((t * 0.16) % 1);
      const p2 = corridor2.getPointAt((t * 0.2 + 0.4) % 1);
      pulse1Ref.current.position.copy(p1);
      pulse2Ref.current.position.copy(p2);
    }
  });

  return (
    <group>
      {/* Midnight terrain base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[56, 56]} />
        <meshStandardMaterial color="#040711" roughness={0.95} metalness={0.1} />
      </mesh>

      {/* Subtle cyan/slate grid */}
      <gridHelper args={[36, 36, '#0E7490', '#0F172A']} position={[0, 0.01, 0]} />

      {/* Bay of Bengal deep ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[16.5, 0.015, 0]}>
        <planeGeometry args={[14, 48]} />
        <meshStandardMaterial color="#021324" roughness={0.25} metalness={0.75} />
      </mesh>

      {/* Glowing coastal shoreline */}
      <mesh geometry={coastTubeGeo}>
        <meshBasicMaterial color="#00F0FF" toneMapped={false} />
      </mesh>
      <mesh ref={waveRef} rotation={[-Math.PI / 2, 0, 0]} position={[10.3, 0.022, 0]}>
        <planeGeometry args={[1.6, 28]} />
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.25} />
      </mesh>

      {/* Glowing Primary Road Corridors */}
      <mesh geometry={road1Geo}>
        <meshBasicMaterial color={showTraffic ? '#FF4D6D' : '#00F0FF'} toneMapped={false} />
      </mesh>
      <mesh geometry={road2Geo}>
        <meshBasicMaterial color={showTraffic ? '#F59E0B' : '#8B5CF6'} toneMapped={false} />
      </mesh>

      {/* Simulated Traffic Flow Packets */}
      {showTraffic && (
        <>
          <mesh ref={pulse1Ref}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#10B981" toneMapped={false} />
          </mesh>
          <mesh ref={pulse2Ref}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#00F0FF" toneMapped={false} />
          </mesh>
        </>
      )}

      {/* Simulated Infrastructure Power/Light Grid Nodes */}
      {showInfrastructure &&
        [-6, -2, 2, 6].map((x) =>
          [-4, 0, 4].map((z) => (
            <mesh key={`infra-${x}-${z}`} position={[x, 0.12, z]}>
              <octahedronGeometry args={[0.12, 0]} />
              <meshBasicMaterial color="#10B981" toneMapped={false} />
            </mesh>
          ))
        )}
    </group>
  );
}

function WeatherAndPollutionFX({
  showWeather,
  showPollution,
  weatherCondition,
  aqiValue,
  reducedMotion,
}: {
  showWeather: boolean;
  showPollution: boolean;
  weatherCondition: string;
  aqiValue: number | null;
  reducedMotion: boolean;
}) {
  const rainRef = useRef<THREE.Points>(null);

  const rainPositions = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 24;
      arr[i * 3 + 1] = Math.random() * 9 + 1;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (reducedMotion || !showWeather || !rainRef.current) return;
    const pos = rainRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - delta * 6.5;
      if (y < 0.1) y = 9.5;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  });

  const isRainy =
    weatherCondition.toLowerCase().includes('rain') ||
    weatherCondition.toLowerCase().includes('shower');

  const aqiColor =
    aqiValue == null ? '#8B5CF6' : aqiValue <= 50 ? '#10B981' : aqiValue <= 100 ? '#F59E0B' : '#FF4D6D';

  return (
    <group>
      {showWeather && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[rainPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color={isRainy ? '#38BDF8' : '#00F0FF'}
            size={isRainy ? 0.09 : 0.05}
            transparent
            opacity={isRainy ? 0.75 : 0.35}
          />
        </points>
      )}

      {showPollution && (
        <group>
          {/* Modeled AQI Aura over Industrial & Coastal Corridors */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.5, 0.08, 4.8]}>
            <circleGeometry args={[3.4, 32]} />
            <meshBasicMaterial color={aqiColor} transparent opacity={0.18} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.08, -1.5]}>
            <circleGeometry args={[2.6, 32]} />
            <meshBasicMaterial color={aqiColor} transparent opacity={0.14} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function AnimatedIssueBeacon({
  position,
  categoryColor,
  statusColor,
  selected,
  reducedMotion,
  onClick,
}: {
  position: [number, number, number];
  categoryColor: string;
  statusColor: string;
  selected: boolean;
  reducedMotion: boolean;
  onClick: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.25;
      ringRef.current.scale.set(s, s, 1);
    }
    if (orbRef.current) {
      orbRef.current.position.y = 1.05 + Math.sin(t * 2.5) * 0.14;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={orbRef}
        position={[0, 1.05, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <octahedronGeometry args={[selected ? 0.26 : 0.18, 0]} />
        <meshStandardMaterial
          color={categoryColor}
          emissive={categoryColor}
          emissiveIntensity={selected ? 1.8 : 1.0}
        />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 6]} />
        <meshBasicMaterial color={statusColor} transparent opacity={0.75} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.26, 0.38, 24]} />
        <meshBasicMaterial
          color={statusColor}
          transparent
          opacity={selected ? 0.95 : 0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

const CameraRig = forwardRef<
  TwinCameraHandle,
  { selectedNeighborhood: PilotNeighborhood | null; autoRotate: boolean; reducedMotion: boolean }
>(function CameraRig({ selectedNeighborhood, autoRotate, reducedMotion }, ref) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(0, 0.6, 0));
  const tiltedRef = useRef(false);

  useEffect(() => {
    if (selectedNeighborhood) {
      targetVec.current.set(
        selectedNeighborhood.sceneOffset[0],
        0.7,
        selectedNeighborhood.sceneOffset[1]
      );
    } else {
      targetVec.current.set(0, 0.6, 0);
    }
  }, [selectedNeighborhood]);

  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      const dir = new THREE.Vector3().subVectors(targetVec.current, camera.position).multiplyScalar(0.22);
      if (camera.position.distanceTo(targetVec.current) > 6) {
        camera.position.add(dir);
      }
    },
    zoomOut: () => {
      const dir = new THREE.Vector3().subVectors(camera.position, targetVec.current).multiplyScalar(0.25);
      if (camera.position.distanceTo(targetVec.current) < 28) {
        camera.position.add(dir);
      }
    },
    rotateLeft: () => {
      if (!controlsRef.current) return;
      const offset = camera.position.clone().sub(controlsRef.current.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35);
      camera.position.copy(controlsRef.current.target).add(offset);
    },
    rotateRight: () => {
      if (!controlsRef.current) return;
      const offset = camera.position.clone().sub(controlsRef.current.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.35);
      camera.position.copy(controlsRef.current.target).add(offset);
    },
    toggleTilt: () => {
      tiltedRef.current = !tiltedRef.current;
      camera.position.y = tiltedRef.current ? 16 : 9.5;
    },
    resetView: () => {
      targetVec.current.set(0, 0.6, 0);
      camera.position.set(13, 10.5, 14.5);
    },
  }));

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const step = reducedMotion ? 1 : Math.min(1, delta * 3.5);
    controlsRef.current.target.lerp(targetVec.current, step);
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={!reducedMotion}
      dampingFactor={0.07}
      maxPolarAngle={Math.PI / 2.2}
      minPolarAngle={Math.PI / 10}
      minDistance={5.5}
      maxDistance={28}
      autoRotate={autoRotate && !reducedMotion && !selectedNeighborhood}
      autoRotateSpeed={0.5}
    />
  );
});

export const TwinHologramCanvas = forwardRef<TwinCameraHandle, TwinHologramCanvasProps>(
  function TwinHologramCanvas(
    {
      neighborhoods,
      selectedNeighborhood,
      markers,
      selectedMarker,
      layers,
      autoRotate,
      weatherCondition,
      aqiValue,
      onSelectNeighborhood,
      onSelectMarker,
    },
    ref
  ) {
    const webglAvailable = useMemo(() => isWebGLSupported(), []);
    const reducedMotion = useMemo(
      () =>
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      []
    );

    if (!webglAvailable) {
      return (
        <div className="w-full h-full bg-[#040711] flex flex-col items-center justify-center p-6 text-center">
          <p className="font-display text-xl font-semibold text-[#F8FAFC]">
            3D WebGL Unavailable
          </p>
          <p className="mt-2 text-sm text-[#94A3B8] max-w-md">
            Switch to 3D Geo Map (MapLibre) in the top bar to explore Visakhapatnam with full
            spatial controls.
          </p>
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-[#040711]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [13, 10.5, 14.5], fov: 44, near: 0.1, far: 90 }}>
          <color attach="background" args={['#040711']} />
          <fog attach="fog" args={['#040711', 18, 44]} />

          <ambientLight intensity={0.45} />
          <directionalLight position={[12, 18, 8]} intensity={1.1} color="#E2E8F0" />
          <pointLight position={[5.5, 6, 2.5]} intensity={2.2} distance={18} color="#00F0FF" />
          <pointLight position={[-4, 5, -2]} intensity={1.6} distance={16} color="#8B5CF6" />

          <CoastalGeographyAndRoads
            showTraffic={layers.traffic}
            showInfrastructure={layers.infrastructure}
            reducedMotion={reducedMotion}
          />
          <HologramBuildings neighborhoods={neighborhoods} />
          <WeatherAndPollutionFX
            showWeather={layers.weather}
            showPollution={layers.pollution}
            weatherCondition={weatherCondition}
            aqiValue={aqiValue}
            reducedMotion={reducedMotion}
          />

          {/* Neighborhood Holographic Pillars */}
          {neighborhoods.map((n) => {
            const active = selectedNeighborhood?.id === n.id;
            return (
              <group
                key={n.id}
                position={[n.sceneOffset[0], 0, n.sceneOffset[1]]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNeighborhood(n.id);
                }}
              >
                <mesh position={[0, 1.8, 0]}>
                  <cylinderGeometry args={[0.06, 0.1, 3.6, 8]} />
                  <meshBasicMaterial
                    color={active ? '#00F0FF' : '#8B5CF6'}
                    transparent
                    opacity={active ? 0.95 : 0.45}
                    toneMapped={false}
                  />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
                  <ringGeometry args={[0.65, 0.85, 28]} />
                  <meshBasicMaterial
                    color={active ? '#00F0FF' : '#8B5CF6'}
                    transparent
                    opacity={active ? 0.9 : 0.4}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Live / Demo Civic Issue Beacons */}
          {layers.issues &&
            markers.slice(0, 20).map((m, idx) => {
              const parent = neighborhoods.find((n) => n.id === m.neighborhoodId);
              const base = parent?.sceneOffset ?? [0, 0];
              const angle = (idx * 1.55) % (Math.PI * 2);
              const radius = 1.0 + (idx % 3) * 0.55;
              const px = Math.min(8.4, base[0] + Math.cos(angle) * radius);
              const pz = base[1] + Math.sin(angle) * radius;

              return (
                <AnimatedIssueBeacon
                  key={m.id}
                  position={[px, 0, pz]}
                  categoryColor={ISSUE_CATEGORY_META[m.category].color}
                  statusColor={ISSUE_STATUS_META[m.status].color}
                  selected={selectedMarker?.id === m.id}
                  reducedMotion={reducedMotion}
                  onClick={() => onSelectMarker(m)}
                />
              );
            })}

          <CameraRig
            ref={ref}
            selectedNeighborhood={selectedNeighborhood}
            autoRotate={autoRotate}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    );
  }
);
