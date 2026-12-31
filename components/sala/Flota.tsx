"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Transportadora } from "@/lib/transportadoras";

/* ------------------------------------------------------------------ geometría del camión */

type V2 = [number, number];
const ANCHO = 2.3;

/** Polígono con esquinas redondeadas. */
function forma(puntos: V2[], r: number): THREE.Shape {
  const s = new THREE.Shape();
  const n = puntos.length;
  puntos.forEach((p, i) => {
    const a = puntos[(i + n - 1) % n], b = puntos[(i + 1) % n];
    const hacia = (q: V2): V2 => {
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), k = Math.min(r, l / 2) / l;
      return [p[0] + dx * k, p[1] + dy * k];
    };
    const e = hacia(a), f = hacia(b);
    if (i === 0) s.moveTo(...e); else s.lineTo(...e);
    s.quadraticCurveTo(p[0], p[1], f[0], f[1]);
  });
  s.closePath();
  return s;
}

const caja = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0.03) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)).translate(x, y, z);

function extruir(s: THREE.Shape, fondo: number, bisel: number, z = 0) {
  return new THREE.ExtrudeGeometry(s, { depth: fondo - 2 * bisel, bevelEnabled: bisel > 0, bevelSize: bisel, bevelOffset: -bisel, bevelThickness: bisel, bevelSegments: 4, curveSegments: 14 })
    .translate(0, 0, z - fondo / 2 + bisel);
}

const aro = (radio: number, ancho: number, x: number, z: number, y = 0.52) =>
  new THREE.CylinderGeometry(radio, radio, ancho, 36).rotateX(Math.PI / 2).translate(x, y, z);

/** Une las piezas de un mismo material. Así cada camión se dibuja en pocas pasadas. */
function unir(piezas: THREE.BufferGeometry[]) {
  const iguales = piezas.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    return g;
  });
  return mergeGeometries(iguales) as THREE.BufferGeometry;
}

/** Pieza plana apoyada en el parabrisas inclinado. */
function enParabrisas(s: THREE.Shape, grueso: number, fuera: number) {
  const abajo = new THREE.Vector3(3.5, 1.62, 0), arriba = new THREE.Vector3(3.14, 2.86, 0);
  const y = arriba.clone().sub(abajo).normalize();
  const n = new THREE.Vector3(y.y, -y.x, 0);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), y, n).setPosition(abajo.clone().add(arriba).multiplyScalar(0.5).addScaledVector(n, fuera));
  return new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 10 }).applyMatrix4(m);
}

let piezas: Record<"cabina" | "caja" | "oscuro" | "vidrio" | "aluminio" | "llanta" | "luz" | "freno" | "ambar", THREE.BufferGeometry> | null = null;
let rin: THREE.BufferGeometry | null = null;
const EJES = [2.42, -2.35, -3.45];

function armar() {
  if (piezas) return piezas;
  const lados = [-1, 1];

  // Cabina: perfil con parabrisas inclinado y paso de rueda, extruido a lo ancho.
  const perfil = new THREE.Shape();
  perfil.moveTo(1.62, 0.62);
  perfil.lineTo(1.78, 0.62);
  perfil.absarc(2.42, 0.52, 0.66, Math.PI - 0.15, 0.15, true);
  perfil.lineTo(3.36, 0.62);
  perfil.quadraticCurveTo(3.52, 0.62, 3.53, 0.8);
  perfil.lineTo(3.52, 1.55);
  perfil.quadraticCurveTo(3.5, 1.68, 3.46, 1.8);
  perfil.lineTo(3.2, 2.72);
  perfil.quadraticCurveTo(3.12, 3.0, 2.84, 3.02);
  perfil.lineTo(1.62, 3.02);
  perfil.closePath();
  // Deflector: sube desde el techo hasta la altura de la caja.
  const deflector = forma([[1.62, 3.0], [2.95, 3.0], [2.5, 3.3], [1.62, 3.68]], 0.12);

  const ventana = forma([[2.0, 1.86], [3.32, 1.86], [3.1, 2.68], [2.0, 2.68]], 0.12);
  const puerta = forma([[1.86, 1.2], [3.42, 1.2], [3.42, 1.7], [3.1, 2.82], [1.86, 2.82]], 0.1);
  const huecoPuerta = forma([[1.875, 1.215], [3.405, 1.215], [3.405, 1.7], [3.09, 2.805], [1.875, 2.805]], 0.1);
  puerta.holes.push(huecoPuerta);

  piezas = {
    cabina: unir([
      extruir(perfil, ANCHO, 0.1),
      extruir(deflector, 1.9, 0.12),
      // Faldones aerodinámicos entre ejes.
      ...lados.map((z) => caja(3.1, 0.46, 0.05, -0.12, 0.78, z * 1.1, 0.02)),
      ...lados.map((z) => caja(0.5, 0.46, 0.05, -4.28, 0.78, z * 1.1, 0.02)),
    ]),
    caja: unir([caja(6.05, 2.72, 2.42, -1.55, 2.46, 0, 0.07)]),
    aluminio: unir([
      ...lados.flatMap((z) => [caja(6.0, 0.09, 0.05, -1.55, 1.13, z * 1.21, 0.015), caja(6.0, 0.07, 0.05, -1.55, 3.8, z * 1.21, 0.015)]),
      ...lados.map((z) => caja(0.07, 2.66, 0.05, 1.42, 2.46, z * 1.21, 0.015)),
      ...lados.map((z) => caja(0.07, 2.66, 0.05, -4.52, 2.46, z * 1.21, 0.015)),
      ...lados.map((z) => caja(0.26, 0.035, 0.03, 2.12, 1.62, z * 1.165, 0.012)),
      caja(0.03, 0.06, 1.5, 3.54, 1.5, 0, 0.015),
    ]),
    oscuro: unir([
      caja(7.7, 0.22, 1.0, -0.6, 0.86, 0),
      caja(0.24, 1.9, 1.9, 1.52, 1.95, 0),
      caja(0.22, 0.3, 2.2, 3.46, 0.56, 0, 0.08),
      caja(0.05, 0.42, 1.55, 3.525, 1.22, 0, 0.05),
      ...[1.1, 1.22, 1.34].map((y) => caja(0.03, 0.025, 1.42, 3.56, y, 0, 0.01)),
      ...lados.map((z) => new THREE.ExtrudeGeometry(puerta, { depth: 0.006, bevelEnabled: false }).translate(0, 0, z > 0 ? ANCHO / 2 : -ANCHO / 2 - 0.006)),
      // Espejos.
      ...lados.flatMap((z) => [caja(0.14, 0.5, 0.2, 3.3, 2.28, z * 1.42, 0.06), caja(0.06, 0.05, 0.28, 3.24, 2.56, z * 1.24, 0.02)]),
      ...lados.map((z) => caja(0.42, 0.06, 0.12, 2.0, 0.68, z * 1.12, 0.02)),
      caja(0.12, 0.16, 2.3, -4.6, 0.72, 0, 0.03),
      ...EJES.map((x) => new THREE.CylinderGeometry(0.09, 0.09, 1.9, 10).rotateX(Math.PI / 2).translate(x, 0.52, 0)),
    ]),
    vidrio: unir([
      ...lados.map((z) => new THREE.ExtrudeGeometry(ventana, { depth: 0.014, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z > 0 ? ANCHO / 2 - 0.002 : -ANCHO / 2 - 0.012)),
      enParabrisas(forma([[-0.98, -0.5], [0.98, -0.5], [0.9, 0.5], [-0.9, 0.5]], 0.14), 0.012, 0.0),
    ]),
    llanta: unir(EJES.flatMap((x) => lados.map((z) => aro(0.52, x > 0 ? 0.3 : 0.46, x, z * (x > 0 ? 0.98 : 0.9))))),
    luz: unir([
      ...lados.map((z) => caja(0.05, 0.07, 0.46, 3.535, 1.02, z * 0.8, 0.03)),
      ...lados.map((z) => caja(0.05, 0.26, 0.06, 3.53, 1.1, z * 1.02, 0.025)),
    ]),
    freno: unir(lados.map((z) => caja(0.04, 0.32, 0.1, -4.6, 1.0, z * 1.05, 0.02))),
    ambar: unir([-3.9, -2.9, -0.9, 0.5].flatMap((x) => lados.map((z) => caja(0.13, 0.045, 0.02, x, 1.055, z * 1.225, 0.008)))),
  };

  // Rin de aluminio con aberturas, centrado en el origen para que gire.
  const disco = new THREE.Shape().absarc(0, 0, 0.34, 0, Math.PI * 2, false) as THREE.Shape;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    disco.holes.push(new THREE.Path().absellipse(Math.cos(a) * 0.225, Math.sin(a) * 0.225, 0.06, 0.042, 0, Math.PI * 2, false, a) as THREE.Path);
  }
  rin = unir([
    new THREE.ExtrudeGeometry(disco, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 24 }),
    new THREE.TorusGeometry(0.35, 0.022, 10, 36).translate(0, 0, 0.035),
    new THREE.CylinderGeometry(0.1, 0.12, 0.09, 20).rotateX(Math.PI / 2).translate(0, 0, 0.05),
  ]);
  return piezas;
}

/* ------------------------------------------------------------------ pintura y logo */

const TELA = { w: 1160, h: 500 };

/** Pinta el costado: color de la marca, franja y el logo real. Sin logo, escribe el nombre. */
function useCostado(t: Transportadora) {
  const textura = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = TELA.w; c.height = TELA.h;
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 8;
    return x;
  }, []);
  useEffect(() => {
    let vivo = true;
    const lienzo = textura.image as HTMLCanvasElement;
    const g = lienzo.getContext("2d")!;
    const { w, h } = TELA;
    const claro = t.caja === "#ffffff";
    const fondo = () => {
      g.globalCompositeOperation = "source-over";
      g.fillStyle = t.caja; g.fillRect(0, 0, w, h);
      // Franja de marca en la parte de atrás.
      const cola = (d: number, color: string, alfa: number) => {
        g.globalAlpha = alfa; g.fillStyle = color; g.beginPath();
        g.moveTo(0, 0); g.lineTo(150 + d, 0); g.quadraticCurveTo(60 + d, h * 0.55, 190 + d, h); g.lineTo(0, h); g.closePath(); g.fill();
      };
      cola(46, claro ? t.marca : "#ffffff", claro ? 0.22 : 0.1);
      cola(0, claro ? t.marca : "#000000", claro ? 1 : 0.16);
      g.globalAlpha = 1;
    };
    const area = { x: 270, y: 52, w: 830, h: h - 104 };
    const nombre = () => {
      const fuente = getComputedStyle(document.body).fontFamily || "sans-serif";
      const texto = t.nombre.replace(/ \(.*\)$/, "");
      let px = 190;
      do { px -= 6; g.font = `italic 800 ${px}px ${fuente}`; } while (g.measureText(texto).width > area.w - 30 && px > 40);
      g.fillStyle = claro ? t.marca : "#ffffff";
      g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(texto, area.x + area.w / 2, h / 2);
    };
    fondo();
    if (!t.logo) nombre();
    else {
      const img = new Image();
      img.onload = () => {
        if (!vivo) return;
        fondo();
        const [cx, cy, cw, ch] = t.corte ?? [0, 0, 1, 1];
        const sw = img.naturalWidth * cw, sh = img.naturalHeight * ch;
        const k = Math.min(area.w / sw, area.h / sh);
        g.imageSmoothingQuality = "high";
        // En caja blanca, «multiply» borra el gris del recorte y deja solo el logo.
        if (claro) { g.globalCompositeOperation = "multiply"; g.filter = "brightness(1.06) contrast(1.04)"; }
        g.drawImage(img, img.naturalWidth * cx, img.naturalHeight * cy, sw, sh, area.x + (area.w - sw * k) / 2, area.y + (area.h - sh * k) / 2, sw * k, sh * k);
        g.filter = "none"; g.globalCompositeOperation = "source-over";
        textura.needsUpdate = true;
      };
      img.onerror = () => { if (vivo) { fondo(); nombre(); textura.needsUpdate = true; } };
      img.src = `${RAIZ}/transportadoras/${t.logo}.webp`;
    }
    textura.needsUpdate = true;
    return () => { vivo = false; };
  }, [t, textura]);
  useEffect(() => () => textura.dispose(), [textura]);
  return textura;
}

const RAIZ = process.env.NEXT_PUBLIC_RAIZ ?? "";

function Camion({ t, sencillo, velocidad, elegido }: { t: Transportadora; sencillo: boolean; velocidad: React.RefObject<number>; elegido: boolean }) {
  const p = armar();
  const costado = useCostado(t);
  const rines = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((_, dt) => {
    for (const r of rines.current) if (r) r.rotation.z -= Math.min(dt, 0.05) * (velocidad.current ?? 0) * 1.5;
  });
  const sombra = !sencillo;
  return (
    <group>
      <mesh geometry={p.cabina} castShadow={sombra}>
        <meshPhysicalMaterial color={t.marca} metalness={0.25} roughness={0.34} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
      <mesh geometry={p.caja} castShadow={sombra}>
        <meshStandardMaterial color={t.caja} metalness={0.05} roughness={0.42} />
      </mesh>
      {[1, -1].map((z) => (
        <mesh key={z} position={[-1.55, 2.46, z * 1.217]} rotation={[0, z > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[5.86, 2.52]} />
          <meshStandardMaterial map={costado} metalness={0.05} roughness={0.36} emissive="#ffffff" emissiveMap={costado} emissiveIntensity={elegido ? 0.42 : 0.26} />
        </mesh>
      ))}
      <mesh geometry={p.aluminio}><meshStandardMaterial color="#d8dee8" metalness={0.9} roughness={0.28} /></mesh>
      <mesh geometry={p.oscuro} castShadow={sombra}><meshStandardMaterial color="#12161f" metalness={0.35} roughness={0.55} /></mesh>
      <mesh geometry={p.vidrio}><meshPhysicalMaterial color="#2a4a70" metalness={0.75} roughness={0.12} clearcoat={1} /></mesh>
      <mesh geometry={p.llanta} castShadow={sombra}><meshStandardMaterial color="#0b0d11" roughness={0.88} /></mesh>
      <mesh geometry={p.luz}><meshBasicMaterial color="#f4fbff" toneMapped={false} /></mesh>
      <mesh geometry={p.freno}><meshBasicMaterial color="#ff2436" toneMapped={false} /></mesh>
      <mesh geometry={p.ambar}><meshBasicMaterial color="#ffb020" toneMapped={false} /></mesh>
      {EJES.flatMap((x, i) => [1, -1].map((z, j) => (
        <mesh key={`${x}${z}`} ref={(m) => { rines.current[i * 2 + j] = m; }} geometry={rin!} position={[x, 0.52, z * 1.1]} rotation={[0, z > 0 ? 0 : Math.PI, 0]}>
          <meshStandardMaterial color="#cfd6e1" metalness={0.95} roughness={0.22} />
        </mesh>
      )))}
      {/* Haz de luz sobre el asfalto. */}
      <mesh position={[6.1, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 2.9]} />
        <meshBasicMaterial map={haz()} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.5} />
      </mesh>
    </group>
  );
}

let _haz: THREE.CanvasTexture | null = null;
function haz() {
  if (_haz) return _haz;
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const g = c.getContext("2d")!;
  const d = g.createRadialGradient(0, 32, 2, 10, 32, 110);
  d.addColorStop(0, "rgba(220,240,255,.9)"); d.addColorStop(1, "rgba(220,240,255,0)");
  g.fillStyle = d; g.beginPath(); g.moveTo(0, 16); g.lineTo(128, 0); g.lineTo(128, 64); g.lineTo(0, 48); g.fill();
  _haz = new THREE.CanvasTexture(c);
  return _haz;
}

/* ------------------------------------------------------------------ vía y ciudad */

function Via({ velocidad }: { velocidad: React.RefObject<number> }) {
  const lineas = useRef<THREE.Group>(null);
  const lejos = useRef<THREE.Group>(null);
  const cerca = useRef<THREE.Group>(null);
  const edificios = useMemo(() => {
    const ventana = document.createElement("canvas"); ventana.width = 64; ventana.height = 128;
    const g = ventana.getContext("2d")!;
    g.fillStyle = "#0b1a3a"; g.fillRect(0, 0, 64, 128);
    let s = 7;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let y = 6; y < 124; y += 9) for (let x = 5; x < 60; x += 9) {
      const v = r();
      g.fillStyle = v > 0.72 ? "#ffd98a" : v > 0.45 ? "#5cc8ff" : "#14305f";
      g.globalAlpha = v > 0.45 ? 0.5 + r() * 0.5 : 1;
      g.fillRect(x, y, 5, 5);
    }
    const mapa = new THREE.CanvasTexture(ventana); mapa.colorSpace = THREE.SRGBColorSpace;
    const fila = (n: number, paso: number, z: number, min: number, max: number) => Array.from({ length: n }, (_, i) => ({ x: i * paso + r() * 1.4, z: z - r() * 3, w: 2.6 + r() * 2.2, h: min + r() * (max - min) }));
    return { mapa, lejos: fila(16, 5, -26, 5, 11), cerca: fila(12, 7, -15, 2, 4.6) };
  }, []);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05) * (velocidad.current ?? 0);
    const mover = (g: THREE.Group | null, k: number, largo: number) => { if (g) g.position.x = -((-g.position.x + d * k) % largo); };
    mover(lineas.current, 1, 4); mover(cerca.current, 0.55, 84); mover(lejos.current, 0.25, 80);
  });
  const torre = (e: { x: number; z: number; w: number; h: number }, i: number, dx: number) => (
    <mesh key={`${i}-${dx}`} position={[e.x + dx, e.h / 2, e.z]}>
      <boxGeometry args={[e.w, e.h, 2.6]} />
      <meshBasicMaterial map={edificios.mapa} />
    </mesh>
  );
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[140, 90]} />
        <meshStandardMaterial color="#0a1c44" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 15.5]} />
        <meshStandardMaterial color="#1b2436" roughness={0.38} metalness={0.45} />
      </mesh>
      {[-7.6, 7.6].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]}><planeGeometry args={[140, 0.14]} /><meshBasicMaterial color="#22d3ee" toneMapped={false} /></mesh>
      ))}
      <group ref={lineas}>
        {[-2.4, 2.5].flatMap((z) => Array.from({ length: 34 }, (_, i) => (
          <mesh key={`${z}${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[i * 4 - 64, 0.012, z]}><planeGeometry args={[1.9, 0.12]} /><meshBasicMaterial color="#dbe7f7" /></mesh>
        )))}
      </group>
      <group ref={cerca}>{[-60, 24, 108].flatMap((dx) => edificios.cerca.map((e, i) => torre(e, i, dx)))}</group>
      <group ref={lejos}>{[-60, 20, 100].flatMap((dx) => edificios.lejos.map((e, i) => torre(e, i, dx)))}</group>
    </>
  );
}

/* ------------------------------------------------------------------ caravana */

const CARRILES = [0, -4.9];
const FRENTE = 5;
const PASO = 9.9;
const FILA = 9.1;

/** Un grupo de camiones. Entra por la izquierda y, cuando cambia el país, sale acelerando por la derecha. */
function Caravana({ flota, sale, elegido, sencillo, velocidad, onElegir }: {
  flota: Transportadora[]; sale: boolean; elegido: string | null; sencillo: boolean; velocidad: React.RefObject<number>; onElegir: (n: string) => void;
}) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const entrada = useRef(-34);
  const paseo = useRef(0);
  const alFrente = useRef<number[]>(flota.map(() => 0));
  const enCarril = [Math.ceil(flota.length / 2), Math.floor(flota.length / 2)];
  // Con pocos camiones se quedan a la vista; con muchos, van pasando.
  const pasa = flota.length > 4;
  const largo = Math.max(enCarril[0], 4) * PASO;
  useFrame(({ clock, camera, size }, dtReal) => {
    // Con pocos camiones van en fila; si no caben, la fila se asoma despacio de un lado al otro.
    const ancho = camera.position.length() * 0.536 * (size.width / Math.max(1, size.height));
    const asomo = Math.max(0, (flota.length * FILA - ancho) / 2);
    const dt = Math.min(dtReal, 0.05);
    if (sale) entrada.current += dt * (16 + Math.max(0, entrada.current) * 1.6);
    else entrada.current += (0 - entrada.current) * Math.min(1, dt * 2.6);
    if (!elegido && velocidad.current) paseo.current += dt * 0.85;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const carril = i % 2, puesto = Math.floor(i / 2);
      let x: number;
      if (pasa) {
        const crudo = puesto * PASO + carril * (PASO / 2) + paseo.current * (carril ? 0.8 : 1);
        x = ((((crudo + largo / 2) % largo) + largo) % largo) - largo / 2;
      } else x = (i - (flota.length - 1) / 2) * FILA + 0.3 - Math.cos(clock.elapsedTime * 0.28) * asomo + Math.sin(clock.elapsedTime * 0.45 + i * 2.1) * 0.3 * (velocidad.current ? 1 : 0);
      const meta = flota[i].nombre === elegido ? 1 : 0;
      const a = (alFrente.current[i] += (meta - alFrente.current[i]) * Math.min(1, dt * 3.2));
      g.position.set(THREE.MathUtils.lerp(x, 0.4, a) + entrada.current, velocidad.current ? Math.sin(clock.elapsedTime * 9 + i * 3) * 0.008 : 0, THREE.MathUtils.lerp(CARRILES[carril], FRENTE, a));
      g.rotation.y = -(meta - a) * 0.22;
    });
  });
  return (
    <>
      {flota.map((t, i) => (
        <group
          key={t.nombre}
          ref={(g) => { refs.current[i] = g; }}
          position={[-60, 0, 0]}
          onClick={(e) => { e.stopPropagation(); if (!sale) onElegir(t.nombre); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { document.body.style.cursor = ""; }}
        >
          <Camion t={t} sencillo={sencillo} velocidad={velocidad} elegido={elegido === t.nombre} />
        </group>
      ))}
    </>
  );
}

function Camara() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspecto = size.width / Math.max(1, size.height);
    const k = Math.min(1.32, Math.max(1, 1.6 / aspecto));
    camera.position.set(4.6 * k, 3.1 * k, 18.6 * k);
    camera.lookAt(0.3, 2.35, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/** Camiones de las transportadoras del país, con su logo. Cambian cuando cambia el país. */
export default function Flota({ clave, flota, elegido, movil, onElegir }: {
  /** Identifica el grupo: al cambiar, salen unos camiones y entran otros. */
  clave: string; flota: Transportadora[]; elegido: string | null; movil: boolean; onElegir: (nombre: string | null) => void;
}) {
  const [grupos, setGrupos] = useState([{ clave, flota }]);
  const velocidad = useRef(7);
  const caja = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setGrupos((g) => (g[g.length - 1].clave === clave ? g : [g[g.length - 1], { clave, flota }]));
    const id = window.setTimeout(() => setGrupos((g) => g.slice(-1)), 2200);
    return () => window.clearTimeout(id);
  }, [clave, flota]);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const poner = () => { velocidad.current = m.matches ? 0 : 7; };
    poner();
    m.addEventListener("change", poner);
    // Fuera de la pantalla no se dibuja: ahorra batería.
    const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (caja.current) o.observe(caja.current);
    return () => { m.removeEventListener("change", poner); o.disconnect(); };
  }, []);
  return (
    <div ref={caja} className="f-lienzo">
      <Canvas
        shadows={!movil}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 30, position: [4.6, 3.1, 18.6], near: 1, far: 120 }}
        dpr={movil ? [1, 1.5] : [1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
        onPointerMissed={() => onElegir(null)}
      >
        <fog attach="fog" args={["#16337a", 30, 74]} />
        <Camara />
        <hemisphereLight args={["#a9d4ff", "#1a2444", 1.1]} />
        <directionalLight
          position={[8, 14, 12]} intensity={2.6} color="#fff3df" castShadow={!movil}
          shadow-mapSize={[1024, 1024]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0006}
        />
        <Environment resolution={128} frames={1}>
          <color attach="background" args={["#1b2f63"]} />
          <Lightformer intensity={3.2} position={[0, 9, 4]} scale={[24, 3, 1]} rotation-x={Math.PI / 2} />
          <Lightformer intensity={2} position={[0, 3, 14]} scale={[26, 2.4, 1]} />
          <Lightformer intensity={2.4} color="#8fd8ff" position={[14, 3, 2]} scale={[8, 4, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer intensity={1.4} color="#f0a6ff" position={[-14, 4, 2]} scale={[8, 4, 1]} rotation-y={Math.PI / 2} />
        </Environment>
        <Via velocidad={velocidad} />
        {grupos.map((g, i) => (
          <Caravana key={g.clave} flota={g.flota} sale={i < grupos.length - 1} elegido={elegido} sencillo={movil} velocidad={velocidad} onElegir={onElegir} />
        ))}
      </Canvas>
    </div>
  );
}
