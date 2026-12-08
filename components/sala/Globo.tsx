"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import puntos from "@/data/puntos-globo.json";

const RADIO = 1.62;

export const COORD: Record<string, [number, number]> = {
  Colombia: [4.6, -74.1],
  Guatemala: [15.5, -90.3],
  Honduras: [14.6, -86.6],
  "Costa Rica": [9.9, -84.1],
  Nicaragua: [12.9, -85.2],
  Venezuela: [8.0, -66.6],
  Perú: [-9.2, -75.0],
  Ecuador: [-1.8, -78.2],
  Chile: [-35.7, -71.5],
  "República Dominicana": [18.7, -70.2],
};

/** Acento sutil por país: solo en su punto y su nombre. */
const ACENTO: Record<string, string> = {
  Colombia: "#fde68a",
  Guatemala: "#7dd3fc",
  Honduras: "#5eead4",
  "Costa Rica": "#86efac",
  Nicaragua: "#c4b5fd",
  Venezuela: "#fda4af",
  Perú: "#fca5a5",
  Ecuador: "#fdba74",
  Chile: "#f9a8d4",
  "República Dominicana": "#a5b4fc",
};

export function vector(lat: number, lon: number, radio = RADIO) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radio * Math.sin(phi) * Math.cos(theta),
    radio * Math.cos(phi),
    radio * Math.sin(phi) * Math.sin(theta),
  );
}

function Tierra({ paso }: { paso: number }) {
  const geometria = useMemo(() => {
    const lista = puntos as [number, number][];
    const datos: number[] = [];
    for (let i = 0; i < lista.length; i += paso) {
      const v = vector(lista[i][0], lista[i][1], RADIO);
      datos.push(v.x, v.y, v.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(datos, 3));
    return g;
  }, [paso]);
  return (
    <points geometry={geometria}>
      <pointsMaterial color="#7dd3fc" size={paso > 1 ? 0.02 : 0.014} sizeAttenuation transparent opacity={0.9} />
    </points>
  );
}

function Aros() {
  const grupo = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (grupo.current) grupo.current.rotation.y += dt * 0.08;
  });
  return (
    <group ref={grupo}>
      <mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[2.15, 0.007, 8, 90]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[1.1, 0.6, 0.4]}>
        <torusGeometry args={[2.35, 0.004, 8, 80]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

/** Avión pequeño y blanco: nariz hacia adelante, alas abiertas. */
function Avion() {
  return (
    <group scale={0.55}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.007, 0.06, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.036]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.005, 0.014, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <boxGeometry args={[0.064, 0.002, 0.014]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, -0.026]}>
        <boxGeometry args={[0.026, 0.002, 0.008]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0.007, -0.027]}>
        <boxGeometry args={[0.002, 0.013, 0.008]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function Arco({ desde, hasta }: { desde: string; hasta: string }) {
  const curva = useMemo(() => {
    const a = vector(...COORD[desde]);
    const b = vector(...COORD[hasta]);
    const control = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(RADIO * 1.38);
    return new THREE.QuadraticBezierCurve3(a, control, b);
  }, [desde, hasta]);
  const pulso = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!pulso.current) return;
    const t = (clock.elapsedTime * 0.18) % 1;
    const pos = curva.getPoint(t);
    pulso.current.position.copy(pos);
    pulso.current.up.copy(pos).normalize();
    if (t < 0.99) pulso.current.lookAt(curva.getPoint(Math.min(1, t + 0.01)));
  });
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curva, 32, 0.004, 5, false]} />
        <meshBasicMaterial color="#bae6fd" transparent opacity={0.75} />
      </mesh>
      <group ref={pulso}>
        <Avion />
      </group>
    </group>
  );
}

function Marcador({ nombre, encendido, onPais }: { nombre: string; encendido: boolean; onPais: (pais: string) => void }) {
  const malla = useRef<THREE.Mesh>(null);
  const posicion = useMemo(() => vector(...COORD[nombre], RADIO + 0.02), [nombre]);
  useFrame(({ clock }) => {
    if (!malla.current || !encendido) return;
    const s = 1 + Math.sin(clock.elapsedTime * 3 + posicion.x) * 0.12;
    malla.current.scale.setScalar(s);
  });
  const acento = ACENTO[nombre] ?? "#e0f2fe";
  return (
    <group>
      <mesh ref={malla} position={posicion} onClick={(ev) => { ev.stopPropagation(); onPais(nombre); }}>
        <sphereGeometry args={[encendido ? 0.02 : 0.012, 16, 16]} />
        <meshBasicMaterial color={encendido ? acento : "#334155"} />
      </mesh>
      <Html position={posicion} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
        <span className={`g-nombre ${encendido ? "" : "g-nombre-off"}`} style={{ ["--a" as string]: acento }}>{nombre === "República Dominicana" ? "Rep. Dominicana" : nombre}</span>
      </Html>
    </group>
  );
}

function Vuelo({ pais, token }: { pais: string | null; token: number }) {
  const { camera } = useThree();
  const controles = useThree((s) => s.controls) as { target: THREE.Vector3; update: () => void } | null;
  const queda = useRef(0);
  useEffect(() => {
    queda.current = pais ? 1.15 : 0;
  }, [pais, token]);
  useFrame((_, dt) => {
    if (!pais || queda.current <= 0) return;
    queda.current = Math.max(0, queda.current - dt);
    const destino = vector(...COORD[pais], 3.4);
    camera.position.lerp(destino, 0.12);
    if (controles) {
      controles.target.set(0, 0, 0);
      controles.update();
    }
  });
  return null;
}

export default function Globo({
  pais,
  token,
  encendidos,
  arcos,
  movil,
  onPais,
  onDistancia,
}: {
  pais: string | null;
  token: number;
  encendidos: string[];
  arcos: string[];
  movil: boolean;
  onPais: (pais: string) => void;
  onDistancia: (d: number) => void;
}) {
  const inicio = vector(8, -74, movil ? 3.5 : 3.15);
  return (
    <Canvas
      camera={{ position: [inicio.x, inicio.y, inicio.z], fov: movil ? 42 : 38 }}
      dpr={movil ? 1 : [1, 1.5]}
      gl={{ antialias: !movil, powerPreference: "high-performance", alpha: true }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <color attach="background" args={["#031018"]} />
      <mesh>
        <sphereGeometry args={[RADIO * 0.98, 48, 48]} />
        <meshBasicMaterial color="#082033" transparent opacity={0.55} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIO * 1.002, 28, 28]} />
        <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.12} />
      </mesh>
      <Tierra paso={movil ? 3 : 1} />
      <Aros />
      {arcos.map((destino) => <Arco key={destino} desde="Colombia" hasta={destino} />)}
      {Object.keys(COORD).map((nombre) => (
        <Marcador key={nombre} nombre={nombre} encendido={encendidos.includes(nombre)} onPais={onPais} />
      ))}
      <Vuelo pais={pais} token={token} />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        minDistance={1.9}
        maxDistance={6}
        autoRotate={!pais}
        autoRotateSpeed={0.35}
        onChange={(ev) => {
          const ctrl = ev?.target as { getDistance?: () => number } | undefined;
          if (ctrl?.getDistance) onDistancia(ctrl.getDistance());
        }}
      />
    </Canvas>
  );
}
