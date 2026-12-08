"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import textura from "@/data/globo-textura.json";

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

/** Un color vivo por país, para marcadores, rutas y aviones. */
export const COLOR_PAIS: Record<string, string> = {
  Colombia: "#facc15",
  Guatemala: "#38bdf8",
  Honduras: "#22d3ee",
  "Costa Rica": "#34d399",
  Nicaragua: "#a78bfa",
  Venezuela: "#fb7185",
  Perú: "#f43f5e",
  Ecuador: "#fbbf24",
  Chile: "#f472b6",
  "República Dominicana": "#60a5fa",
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

/** ISO numérico de los países donde opera la tienda. */
const ISO_PAIS: Record<string, string> = {
  "170": "Colombia", "320": "Guatemala", "340": "Honduras", "558": "Nicaragua", "188": "Costa Rica",
  "604": "Perú", "214": "República Dominicana", "218": "Ecuador", "862": "Venezuela", "152": "Chile",
};

/** Mapa político a todo color pintado como textura del globo. */
function MapaColor({ encendidos }: { encendidos: string[] }) {
  const clave = encendidos.join(",");
  const tex = useMemo(() => {
    const W = textura.ancho, H = textura.alto;
    const lienzo = document.createElement("canvas");
    const escala = 2;
    lienzo.width = W * escala;
    lienzo.height = H * escala;
    const ctx = lienzo.getContext("2d");
    if (!ctx) return null;
    ctx.scale(escala, escala);
    const mar = ctx.createLinearGradient(0, 0, 0, H);
    mar.addColorStop(0, "#1e1b6b");
    mar.addColorStop(0.5, "#0b3a75");
    mar.addColorStop(1, "#1e1b6b");
    ctx.fillStyle = mar;
    ctx.fillRect(0, 0, W, H);
    textura.paises.forEach((p, i) => {
      const forma = new Path2D(p.d);
      const nombre = ISO_PAIS[p.id];
      if (nombre) return;
      const tono = (i * 137.508) % 360;
      ctx.fillStyle = `hsl(${tono} 70% 52% / 0.78)`;
      ctx.fill(forma);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke(forma);
    });
    // Países de la operación encima, más brillantes y con borde blanco.
    textura.paises.forEach((p) => {
      const nombre = ISO_PAIS[p.id];
      if (!nombre) return;
      const forma = new Path2D(p.d);
      ctx.save();
      ctx.shadowColor = COLOR_PAIS[nombre];
      ctx.shadowBlur = 18;
      ctx.fillStyle = COLOR_PAIS[nombre];
      ctx.globalAlpha = encendidos.includes(nombre) ? 1 : 0.7;
      ctx.fill(forma);
      ctx.restore();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.stroke(forma);
    });
    // Nombre de cada país de la operación, en blanco con borde oscuro.
    const etiquetas: [string, number, number, number][] = [
      ["Colombia", 2.6, -73.0, 12],
      ["Venezuela", 7.4, -66.2, 10],
      ["Perú", -9.8, -75.2, 12],
      ["Ecuador", -1.4, -78.6, 6.5],
      ["Chile", -27, -69.6, 8],
      ["Guatemala", 17.0, -90.2, 4.5],
      ["Honduras", 14.8, -86.8, 4.5],
      ["Nicaragua", 12.8, -85.2, 4.5],
      ["Costa Rica", 10.0, -84.2, 4],
      ["Rep. Dominicana", 17.4, -70.4, 4.5],
    ];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    for (const [nombre, lat, lon, tam] of etiquetas) {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      ctx.font = `800 ${tam}px system-ui, Arial, sans-serif`;
      ctx.lineWidth = Math.max(1.2, tam / 4);
      ctx.strokeStyle = "rgba(6, 12, 40, 0.9)";
      ctx.strokeText(nombre, x, y);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(nombre, x, y);
    }
    const t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  if (!tex) return null;
  return (
    <mesh>
      <sphereGeometry args={[RADIO, 96, 96]} />
      <meshBasicMaterial map={tex} />
    </mesh>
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
        <meshBasicMaterial color="#f472b6" transparent opacity={0.3} />
      </mesh>
      <mesh rotation={[1.1, 0.6, 0.4]}>
        <torusGeometry args={[2.35, 0.004, 8, 80]} />
        <meshBasicMaterial color="#facc15" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function Avion({ color }: { color: string }) {
  // Avión pequeño: nariz hacia +Z, alas en X, cola hacia arriba.
  return (
    <group scale={0.9}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.009, 0.07, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.006, 0.016, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <boxGeometry args={[0.075, 0.003, 0.018]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[0.03, 0.002, 0.01]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.008, -0.032]}>
        <boxGeometry args={[0.002, 0.016, 0.01]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
}

function Arco({ desde, hasta, vivo, desfase }: { desde: string; hasta: string; vivo: boolean; desfase: number }) {
  const color = COLOR_PAIS[hasta] ?? "#bae6fd";
  const curva = useMemo(() => {
    const a = vector(...COORD[desde]);
    const b = vector(...COORD[hasta]);
    const control = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(RADIO * 1.38);
    return new THREE.QuadraticBezierCurve3(a, control, b);
  }, [desde, hasta]);
  const avion = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!avion.current) return;
    const t = (clock.elapsedTime * (vivo ? 0.12 : 0.07) + desfase) % 1;
    const pos = curva.getPoint(t);
    const sig = curva.getPoint(Math.min(1, t + 0.01));
    avion.current.position.copy(pos);
    avion.current.up.copy(pos).normalize();
    if (t < 0.99) avion.current.lookAt(sig);
  });
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curva, 40, vivo ? 0.005 : 0.003, 6, false]} />
        <meshBasicMaterial color={color} transparent opacity={vivo ? 0.95 : 0.45} />
      </mesh>
      <group ref={avion}>
        <Avion color={color} />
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
  return (
    <mesh ref={malla} position={posicion} onClick={(ev) => { ev.stopPropagation(); onPais(nombre); }}>
      <sphereGeometry args={[encendido ? 0.026 : 0.017, 16, 16]} />
      <meshBasicMaterial color={COLOR_PAIS[nombre] ?? "#e0f2fe"} transparent opacity={encendido ? 1 : 0.6} />
    </mesh>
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
      <MapaColor encendidos={encendidos} />
      <mesh>
        <sphereGeometry args={[RADIO * 1.002, 28, 28]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.05} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIO * 1.12, 48, 48]} />
        <meshBasicMaterial color="#22d3ee" side={THREE.BackSide} transparent opacity={0.12} />
      </mesh>
      <Aros />
      {arcos.map((destino, i) => (
        <Arco key={destino} desde="Colombia" hasta={destino} vivo={encendidos.includes(destino)} desfase={(i * 0.37) % 1} />
      ))}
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
