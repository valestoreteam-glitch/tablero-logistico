"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import textura from "@/data/globo-textura.json";
import type { TemaMapa } from "@/lib/temas-mapa";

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
  Colombia: "#e9c46a",
  Guatemala: "#7fb3d5",
  Honduras: "#76c7c0",
  "Costa Rica": "#8fcf9f",
  Nicaragua: "#b7a4e0",
  Venezuela: "#e8919f",
  Perú: "#e07a7a",
  Ecuador: "#f2b880",
  Chile: "#d9a5c9",
  "República Dominicana": "#9bb7f0",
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
function MapaColor({ tema, colores }: { tema: TemaMapa; colores: Record<string, string> }) {
  const clave = tema.id + JSON.stringify(colores);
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
    mar.addColorStop(0, tema.mar[0]);
    mar.addColorStop(0.5, tema.mar[1]);
    mar.addColorStop(1, tema.mar[0]);
    ctx.fillStyle = mar;
    ctx.fillRect(0, 0, W, H);
    textura.paises.forEach((p) => {
      const forma = new Path2D(p.d);
      if (ISO_PAIS[p.id]) return;
      ctx.fillStyle = tema.tierra;
      ctx.fill(forma);
      ctx.strokeStyle = tema.bordeTierra;
      ctx.lineWidth = 0.6;
      ctx.stroke(forma);
    });
    // Países de la operación encima, más brillantes y con borde blanco.
    textura.paises.forEach((p) => {
      const nombre = ISO_PAIS[p.id];
      if (!nombre) return;
      const forma = new Path2D(p.d);
      ctx.fillStyle = colores[nombre] ?? "#64748b";
      ctx.fill(forma);
      ctx.strokeStyle = tema.bordePais;
      ctx.lineWidth = 0.8;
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
      ctx.strokeStyle = tema.textoBorde;
      ctx.strokeText(nombre, x, y);
      ctx.fillStyle = tema.texto;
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

function Avion({ color, cuerpo }: { color: string; cuerpo: string }) {
  // Avión pequeño: nariz hacia +Z, alas en X, cola hacia arriba.
  return (
    <group scale={1.05}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.006, 0.009, 0.07, 8]} />
        <meshBasicMaterial color={cuerpo} />
      </mesh>
      <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.006, 0.016, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <boxGeometry args={[0.075, 0.003, 0.018]} />
        <meshBasicMaterial color={cuerpo} />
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

function Arco({ desde, hasta, vivo, desfase, tema }: { desde: string; hasta: string; vivo: boolean; desfase: number; tema: TemaMapa }) {
  const color = tema.ruta;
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
        <tubeGeometry args={[curva, 40, 0.0025, 6, false]} />
        <meshBasicMaterial color={color} transparent opacity={vivo ? 0.75 : 0.4} />
      </mesh>
      <group ref={avion}>
        <Avion color={tema.avionDetalle} cuerpo={tema.avion} />
      </group>
    </group>
  );
}

function Marcador({ nombre, encendido, onPais, color }: { nombre: string; encendido: boolean; onPais: (pais: string) => void; color: string }) {
  const malla = useRef<THREE.Mesh>(null);
  const posicion = useMemo(() => vector(...COORD[nombre], RADIO + 0.02), [nombre]);
  useFrame(({ clock }) => {
    if (!malla.current || !encendido) return;
    const s = 1 + Math.sin(clock.elapsedTime * 3 + posicion.x) * 0.12;
    malla.current.scale.setScalar(s);
  });
  return (
    <mesh ref={malla} position={posicion} onClick={(ev) => { ev.stopPropagation(); onPais(nombre); }}>
      <sphereGeometry args={[encendido ? 0.014 : 0.01, 16, 16]} />
      <meshBasicMaterial color={color} />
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
  tema,
  colores,
}: {
  tema: TemaMapa;
  colores: Record<string, string>;
  pais: string | null;
  token: number;
  encendidos: string[];
  arcos: string[];
  movil: boolean;
  onPais: (pais: string) => void;
  onDistancia: (d: number) => void;
}) {
  const inicio = vector(2, -76, movil ? 4 : 3.7);
  return (
    <Canvas
      camera={{ position: [inicio.x, inicio.y, inicio.z], fov: movil ? 42 : 38 }}
      dpr={movil ? 1 : [1, 1.5]}
      gl={{ antialias: !movil, powerPreference: "high-performance", alpha: true }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <color attach="background" args={[tema.fondo]} />
      <MapaColor tema={tema} colores={colores} />
      <mesh>
        <sphereGeometry args={[RADIO * 1.002, 28, 28]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.05} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIO * 1.12, 48, 48]} />
        <meshBasicMaterial color={tema.halo} side={THREE.BackSide} transparent opacity={0.12} />
      </mesh>
      {arcos.map((destino, i) => (
        <Arco key={destino} desde="Colombia" hasta={destino} vivo={encendidos.includes(destino)} desfase={(i * 0.37) % 1} tema={tema} />
      ))}
      {Object.keys(COORD).map((nombre) => (
        <Marcador key={nombre} nombre={nombre} encendido={encendidos.includes(nombre)} onPais={onPais} color={tema.texto} />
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
