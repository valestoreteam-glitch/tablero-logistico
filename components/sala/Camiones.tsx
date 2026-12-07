"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

function Camion({ x, activo, semilla }: { x: number; activo: boolean; semilla: number }) {
  const grupo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!grupo.current) return;
    grupo.current.position.y = Math.sin(clock.elapsedTime * 2.2 + semilla) * 0.05;
    const meta = activo ? 1.28 : 0.92;
    const s = grupo.current.scale.x + (meta - grupo.current.scale.x) * 0.08;
    grupo.current.scale.setScalar(s);
  });
  return (
    <group ref={grupo} position={[x, 0, 0]}>
      <mesh position={[0.12, 0.12, 0]}>
        <boxGeometry args={[0.46, 0.26, 0.26]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0369a1" emissiveIntensity={activo ? 0.9 : 0.25} />
      </mesh>
      <mesh position={[-0.24, 0.08, 0]}>
        <boxGeometry args={[0.2, 0.18, 0.22]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.35} />
      </mesh>
      {[-0.28, -0.08, 0.16, 0.3].map((px) => (
        <mesh key={px} position={[px, -0.06, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.04, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
    </group>
  );
}

function Recorrido({ indice }: { indice: number }) {
  const luz = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!luz.current) return;
    const t = (clock.elapsedTime * 0.22) % 1;
    luz.current.position.x = -2.6 + t * 5.2;
  });
  return (
    <group>
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[5.6, 0.015, 0.04]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} />
      </mesh>
      {[-2.6, -1.56, -0.52, 0.52, 1.56, 2.6].map((x, i) => (
        <Camion key={x} x={x} activo={i === indice} semilla={i} />
      ))}
      <mesh ref={luz} position={[-2.6, 0.28, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

export default function Camiones({ indice }: { indice: number }) {
  return (
      <Canvas camera={{ position: [0, 0.85, 5.2], fov: 32 }} dpr={1} gl={{ antialias: true, alpha: true }} style={{ width: "100%", height: "100%" }}>
      <ambientLight intensity={0.7} />
      <pointLight position={[0, 2, 3]} color="#7dd3fc" intensity={12} />
      <Recorrido indice={indice} />
    </Canvas>
  );
}
