export function CityLighting() {
  return (
    <>
      <color attach="background" args={['#060913']} />
      <fog attach="fog" args={['#060913', 20, 48]} />
      <ambientLight intensity={0.65} color="#CBD5E1" />
      <hemisphereLight args={['#E2E8F0', '#0F172A', 0.55]} />
      <directionalLight position={[14, 24, 12]} intensity={1.35} color="#E2E8F0" />
      <directionalLight position={[-14, 14, -12]} intensity={0.75} color="#00F0FF" />
      <pointLight position={[0, 7, 0]} intensity={1.2} distance={26} color="#FBBF24" />
    </>
  );
}
