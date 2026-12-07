"use client";

import { createContext, useContext } from "react";
import type { Bolsa } from "@/lib/medir";
import type { Linea } from "@/lib/use-linea";

export type Vista =
  | "resumen"
  | "despacho"
  | "entregas"
  | "novedades"
  | "transportadoras"
  | "semaforo"
  | "caja"
  | "unmerco"
  | "bono"
  | "asesores"
  | "conexiones";

export const VISTAS: { id: Vista; nombre: string }[] = [
  { id: "resumen", nombre: "Proceso en vivo" },
  { id: "despacho", nombre: "Despacho y montaje" },
  { id: "entregas", nombre: "Entregas y tiempos" },
  { id: "novedades", nombre: "Novedades y devoluciones" },
  { id: "transportadoras", nombre: "Transportadoras" },
  { id: "semaforo", nombre: "Semáforo y cobertura" },
  { id: "caja", nombre: "Flujo de caja" },
  { id: "unmerco", nombre: "Unmerco" },
  { id: "bono", nombre: "Bono del equipo" },
  { id: "asesores", nombre: "Asesores" },
  { id: "conexiones", nombre: "Conexiones" },
];

export type Detalle = { titulo: string; texto: string };

export type Acciones = {
  vista: Vista;
  setVista: (v: Vista) => void;
  pais: string;
  tr: string;
  elegirPais: (pais: string) => void;
  setTr: (tr: string) => void;
  linea: Linea;
  bolsa: Bolsa | null;
  abrir: (d: Detalle) => void;
  bonoSim: { ent: number; desp: number; dev: number; can: number };
  setBono: (parcial: Partial<Acciones["bonoSim"]>) => void;
};

const Contexto = createContext<Acciones | null>(null);

export function ProveedorTablero({ valor, children }: { valor: Acciones; children: React.ReactNode }) {
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useT(): Acciones {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("El tablero no está listo");
  return valor;
}
