export function CityRoads() {
  const streetLampPositions: [number, number, number][] = [
    [-8, 0, -1.1],
    [-4, 0, -1.1],
    [4, 0, -1.1],
    [8, 0, -1.1],
    [-8, 0, 1.1],
    [-4, 0, 1.1],
    [4, 0, 1.1],
    [8, 0, 1.1],
    [-1.1, 0, -6],
    [-1.1, 0, 6],
    [1.1, 0, -6],
    [1.1, 0, 6],
  ];

  return (
    <group>
      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#070B18" roughness={0.92} metalness={0.15} />
      </mesh>

      {/* Subtle futuristic grid */}
      <gridHelper args={[32, 32, '#334155', '#1E293B']} position={[0, 0.01, 0]} />

      {/* Main East-West Road (Asphalt + Cyan Center Line) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[28, 1.5]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <planeGeometry args={[28, 0.09]} />
        <meshBasicMaterial color="#00F0FF" />
      </mesh>

      {/* Main North-South Road (Asphalt + Amber Center Line) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
        <planeGeometry args={[1.5, 24]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} metalness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 0]}>
        <planeGeometry args={[0.09, 24]} />
        <meshBasicMaterial color="#F59E0B" />
      </mesh>

      {/* Bay of Bengal Coastal Water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.8, 0.015, 0]}>
        <planeGeometry args={[6.5, 32]} />
        <meshStandardMaterial color="#0369A1" roughness={0.25} metalness={0.6} />
      </mesh>

      {/* Emerald Coastal Park Belt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.1, 0.018, 0]}>
        <planeGeometry args={[1.0, 26]} />
        <meshStandardMaterial color="#065F46" roughness={0.85} />
      </mesh>

      {/* Glowing Warm Streetlights */}
      {streetLampPositions.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.9, 6]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.92, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
