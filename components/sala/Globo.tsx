"use client";

import { OrbitControls } from "@react-three/drei";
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

let _punto: THREE.CanvasTexture | null = null;
/** Punto redondo, para que la tierra se lea como mapa y no como polvo. */
function punto() {
  if (_punto) return _punto;
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.beginPath(); g.arc(16, 16, 15, 0, Math.PI * 2); g.fill();
  return (_punto = new THREE.CanvasTexture(c));
}

function Tierra({ paso, lejos }: { paso: number; lejos: boolean }) {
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
      <pointsMaterial color="#5fd4ff" map={punto()} alphaTest={0.4} size={lejos ? 0.014 : 0.032} sizeAttenuation />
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

function Arco({ desde, hasta, tenue }: { desde: string; hasta: string; tenue: boolean }) {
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
        <meshBasicMaterial color="#bae6fd" transparent opacity={tenue ? 0.16 : 0.75} />
      </mesh>
      <group ref={pulso} visible={!tenue}>
        <Avion />
      </group>
    </group>
  );
}

/** Dónde va el nombre de cada país respecto a su punto. Van abiertos en abanico para que no se tapen. */
const ROTULO: Record<string, { x: number; y: number }> = {
  Guatemala: { x: -22, y: -34 },
  Honduras: { x: -6, y: -66 },
  Nicaragua: { x: -62, y: 6 },
  "Costa Rica": { x: -46, y: 36 },
  "República Dominicana": { x: 26, y: -30 },
  Venezuela: { x: 34, y: -14 },
  Colombia: { x: 40, y: 12 },
  Ecuador: { x: -36, y: 10 },
  Perú: { x: -36, y: 12 },
  Chile: { x: -36, y: 0 },
};

function Marcador({ nombre, encendido, elegido, onPais }: {
  nombre: string; encendido: boolean; elegido: boolean; onPais: (pais: string) => void;
}) {
  const malla = useRef<THREE.Mesh>(null);
  const aro = useRef<THREE.Mesh>(null);
  const posicion = useMemo(() => vector(...COORD[nombre], RADIO + 0.02), [nombre]);
  const giro = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), posicion.clone().normalize()), [posicion]);
  useFrame(({ clock }) => {
    if (malla.current && encendido) malla.current.scale.setScalar((elegido ? 1.7 : 1) + Math.sin(clock.elapsedTime * 3 + posicion.x) * 0.12);
    if (aro.current) {
      const t = (clock.elapsedTime * 0.7) % 1;
      aro.current.scale.setScalar(1 + t * 2.4);
      (aro.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t);
    }
  });
  const acento = ACENTO[nombre] ?? "#e0f2fe";
  return (
    <group>
      <mesh ref={malla} position={posicion} onClick={(ev) => { ev.stopPropagation(); onPais(nombre); }}>
        <sphereGeometry args={[encendido ? 0.022 : 0.012, 16, 16]} />
        <meshBasicMaterial color={encendido ? acento : "#334155"} />
      </mesh>
      {elegido && (
        <mesh ref={aro} position={posicion} quaternion={giro}>
          <ringGeometry args={[0.04, 0.05, 40]} />
          <meshBasicMaterial color={acento} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

const PUNTOS = Object.keys(COORD).map((nombre) => ({ nombre, v: vector(...COORD[nombre], RADIO + 0.02) }));

/** Pone cada nombre sobre su punto. Si el punto queda detrás del globo, el nombre se esconde. */
function Anclas({ nombres }: { nombres: React.RefObject<Record<string, HTMLDivElement | null>> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    for (const p of PUNTOS) {
      const el = nombres.current?.[p.nombre];
      if (!el) continue;
      camera.updateMatrixWorld();
      v.copy(p.v).project(camera);
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
      el.style.visibility = p.v.dot(camera.position) > RADIO * RADIO ? "visible" : "hidden";
    }
  });
  return null;
}

/** Punto de vista fijo: caben los diez países, de República Dominicana a Chile. */
const VISTA: [number, number] = [-8, -76];

/** Mantiene la vista quieta: los países, sus nombres y las rutas nunca cambian de sitio. */
function Encuadre() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const casa = useMemo(() => {
    const aspecto = size.width / Math.max(1, size.height);
    return vector(...VISTA, aspecto >= 0.95 ? 4.5 : Math.min(6.4, 4.5 * (0.95 / aspecto)));
  }, [size.width, size.height]);
  useFrame(() => {
    camera.position.copy(casa);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

const ARRIBA = new THREE.Vector3(0, 1, 0);
/** Eje horizontal de la vista, para inclinar el globo con el ratón. */
const LADO = new THREE.Vector3().crossVectors(ARRIBA, vector(...VISTA, 1)).normalize();

/**
 * La esfera gira sola y también con el clic o el dedo. Solo gira ella: la información queda quieta encima.
 * Va más despacio cuando América está de frente, que es cuando cada nombre cae sobre su país.
 */
function Giratorio({ children }: { children: React.ReactNode }) {
  const grupo = useRef<THREE.Group>(null);
  const lienzo = useThree((s) => s.gl.domElement);
  const giro = useRef({ y: 0, x: 0, tomado: false, quieto: false });
  const q = useMemo(() => new THREE.Quaternion(), []);
  useEffect(() => {
    const g = giro.current;
    g.quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let px = 0, py = 0;
    const mover = (e: PointerEvent) => {
      g.y += (e.clientX - px) * 0.006;
      // Con el dedo, arrastrar hacia arriba o abajo baja por la página.
      if (e.pointerType === "mouse") g.x = Math.max(-0.7, Math.min(0.7, g.x + (e.clientY - py) * 0.005));
      px = e.clientX; py = e.clientY;
    };
    const soltar = () => {
      g.tomado = false;
      lienzo.style.cursor = "grab";
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
    const tomar = (e: PointerEvent) => {
      if (e.button) return;
      g.tomado = true; px = e.clientX; py = e.clientY;
      lienzo.style.cursor = "grabbing";
      window.addEventListener("pointermove", mover);
      window.addEventListener("pointerup", soltar);
      window.addEventListener("pointercancel", soltar);
    };
    lienzo.style.cursor = "grab";
    lienzo.addEventListener("pointerdown", tomar);
    return () => { soltar(); lienzo.removeEventListener("pointerdown", tomar); };
  }, [lienzo]);
  useFrame((_, dt) => {
    const g = giro.current, d = Math.min(dt, 0.1);
    if (!g.tomado) {
      if (!g.quieto) g.y += d * (0.1 + 0.14 * (1 - Math.cos(g.y)));
      g.x -= g.x * Math.min(1, d * 1.5);
    }
    if (!grupo.current) return;
    grupo.current.quaternion.setFromAxisAngle(LADO, g.x).multiply(q.setFromAxisAngle(ARRIBA, g.y));
  });
  return <group ref={grupo}>{children}</group>;
}

export default function Globo({
  pais,
  encendidos,
  arcos,
  movil,
  onPais,
  cifras,
  protector = false,
}: {
  pais: string | null;
  encendidos: string[];
  arcos: string[];
  movil: boolean;
  onPais: (pais: string) => void;
  /** Número que acompaña el nombre de cada país. Solo cifras reales de la base. */
  cifras?: Record<string, number>;
  /** Protector de pantalla: gira solo y no se toca. */
  protector?: boolean;
}) {
  const nombres = useRef<Record<string, HTMLDivElement | null>>({});
  const escala = movil ? 0.72 : 1;
  const inicio = vector(...(protector ? ([8, -74] as [number, number]) : VISTA), protector ? (movil ? 3.5 : 3.15) : 4.5);
  const tierra = (
    <>
      <mesh>
        <sphereGeometry args={[RADIO * 1.002, 28, 28]} />
        <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.06} />
      </mesh>
      <Tierra paso={movil && protector ? 3 : 1} lejos={protector} />
    </>
  );
  return (
    <>
      <Canvas
        camera={{ position: [inicio.x, inicio.y, inicio.z], fov: movil ? 42 : 38 }}
        dpr={movil ? 1 : [1, 1.5]}
        gl={{ antialias: !movil, powerPreference: "high-performance", alpha: true }}
        style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
      >
        <color attach="background" args={["#031018"]} />
        <mesh>
          <sphereGeometry args={[RADIO * 0.98, 48, 48]} />
          <meshBasicMaterial color={protector ? "#082033" : "#0a2a52"} />
        </mesh>
        {protector ? tierra : <Giratorio>{tierra}</Giratorio>}
        {protector && <Aros />}
        {arcos.map((destino) => <Arco key={destino} desde="Colombia" hasta={destino} tenue={!!pais && pais !== "Colombia" && pais !== destino} />)}
        {Object.keys(COORD).map((nombre) => (
          <Marcador key={nombre} nombre={nombre} encendido={encendidos.includes(nombre)} elegido={pais === nombre} onPais={onPais} />
        ))}
        {protector ? (
          <OrbitControls makeDefault enablePan={false} enableDamping minDistance={1.9} maxDistance={6} autoRotate autoRotateSpeed={0.35} />
        ) : (
          <Encuadre />
        )}
        <Anclas nombres={nombres} />
      </Canvas>
      {PUNTOS.map(({ nombre }) => {
        if (protector) return <div key={nombre} ref={(el) => { nombres.current[nombre] = el; }} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", visibility: "hidden" }}><span className="g-nombre" style={{ ["--a" as string]: ACENTO[nombre] }}>{nombre === "República Dominicana" ? "Rep. Dominicana" : nombre}</span></div>;
        const x = ROTULO[nombre].x * (movil && nombre === "Guatemala" ? 0.35 : escala), y = ROTULO[nombre].y * escala;
        return (
          <div key={nombre} ref={(el) => { nombres.current[nombre] = el; }} className="g-rotulo" style={{ ["--a" as string]: ACENTO[nombre] }}>
            <svg width="1" height="1" aria-hidden="true"><line x1={0} y1={0} x2={x} y2={y} /></svg>
            <button type="button" className={`g-boton ${pais === nombre ? "g-boton-on" : ""} ${x < 0 ? "g-izq" : ""}`} style={{ left: x, top: y }} aria-pressed={pais === nombre} onClick={() => onPais(nombre)}>
              {nombre === "República Dominicana" ? "Rep. Dominicana" : nombre}
              {cifras?.[nombre] ? <b>{cifras[nombre]}</b> : null}
            </button>
          </div>
        );
      })}
    </>
  );
}
