import { Canvas } from "@react-three/fiber";
import { OrbitControls, Box } from "@react-three/drei";

function DayBlock({ position, isActive }) {
  return (
    <Box position={position} args={[0.8, 0.8, 0.8]}>
      <meshStandardMaterial 
        color={isActive ? "#3b82f6" : "#1e293b"} 
        emissive={isActive ? "#1d4ed8" : "#000000"}
        emissiveIntensity={isActive ? 0.5 : 0}
        roughness={0.2} 
        metalness={0.8} 
      />
    </Box>
  );
}

export default function Heatmap3D({ logs }) {
  const days = [];
  const today = new Date();
  const getDateString = (date) => date.toISOString().split("T")[0];

  for (let i = 27; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateString = getDateString(date);
    const isActive = logs.some(log => getDateString(new Date(log.date)) === dateString);
    
    const col = i % 7;
    const row = Math.floor(i / 7);

    days.push({ id: i, position: [col - 3, -row + 1.5, 0], isActive });
  }

  return (
    <div style={{ height: "400px", width: "100%", background: "#0b1120" }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        {days.map((day) => <DayBlock key={day.id} position={day.position} isActive={day.isActive} />)}
        <OrbitControls enableZoom={true} enablePan={false} autoRotate={true} autoRotateSpeed={1.5} />
      </Canvas>
    </div>
  );
}