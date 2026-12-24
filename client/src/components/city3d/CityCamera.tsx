import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { PilotNeighborhood } from '../../types/pulse';

interface CityCameraProps {
  selectedNeighborhood: PilotNeighborhood | null;
  reducedMotion: boolean;
}

export function CityCamera({ selectedNeighborhood, reducedMotion }: CityCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const targetVec = useRef(new THREE.Vector3(0, 0.6, 0));

  useEffect(() => {
    if (selectedNeighborhood) {
      targetVec.current.set(
        selectedNeighborhood.sceneOffset[0],
        0.8,
        selectedNeighborhood.sceneOffset[1]
      );
    } else {
      targetVec.current.set(0, 0.6, 0);
    }
  }, [selectedNeighborhood]);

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
      maxPolarAngle={Math.PI / 2.25}
      minPolarAngle={Math.PI / 8}
      minDistance={7}
      maxDistance={24}
      autoRotate={!reducedMotion && !selectedNeighborhood}
      autoRotateSpeed={0.45}
    />
  );
}
