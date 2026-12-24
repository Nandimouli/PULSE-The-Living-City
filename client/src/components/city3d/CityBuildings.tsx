import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
}

const PALETTE = [
  '#CBD5E1', // Brushed Silver
  '#94A3B8', // Steel Silver
  '#E2E8F0', // Bright Silver
  '#38BDF8', // Coastal Glass Blue
  '#8B5CF6', // Bioluminescent Violet
  '#10B981', // Eco Green Accent
];

/**
 * Procedural city blocks rendered via InstancedMesh with per-instance silver & accent colors.
 * Illustrative visualization only—real Visakhapatnam footprints render in 2D MapLibre.
 */
export function CityBuildings() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const buildings = useMemo<BuildingSpec[]>(() => {
    const specs: BuildingSpec[] = [];
    for (let gx = -9; gx <= 8; gx += 1.8) {
      for (let gz = -7; gz <= 7; gz += 1.8) {
        if (Math.abs(gx) < 1.2 || Math.abs(gz) < 1.2) continue;
        const seed = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
        const distFromCenter = Math.hypot(gx, gz);
        const heightBoost = Math.max(0.45, 1.35 - distFromCenter * 0.08);
        const h = (0.9 + seed * 3.8) * heightBoost;
        const w = 0.85 + seed * 0.45;
        const d = 0.85 + ((seed * 7) % 1) * 0.45;
        const color = PALETTE[Math.floor(seed * PALETTE.length) % PALETTE.length];
        specs.push({ x: gx, z: gz, w, d, h, color });
      }
    }
    return specs;
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    buildings.forEach((b, idx) => {
      dummy.position.set(b.x, b.h / 2, b.z);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      color.set(b.color);
      mesh.setColorAt(idx, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [buildings]);

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.32} metalness={0.72} />
      </instancedMesh>

      {/* Silver Coastal Beacon Tower (RK Beach landmark-inspired) */}
      <mesh position={[5.5, 2.8, 2.5]}>
        <cylinderGeometry args={[0.28, 0.45, 5.6, 12]} />
        <meshStandardMaterial
          color="#E2E8F0"
          emissive="#00F0FF"
          emissiveIntensity={0.4}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Central Commercial Spire (Dwaraka Nagar landmark-inspired) */}
      <mesh position={[0.5, 3.2, -1.5]}>
        <boxGeometry args={[0.9, 6.4, 0.9]} />
        <meshStandardMaterial
          color="#CBD5E1"
          emissive="#8B5CF6"
          emissiveIntensity={0.35}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}
