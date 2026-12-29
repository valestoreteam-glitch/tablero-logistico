export type Quien = "tienda" | "transportadora" | "plataforma";

export type Novedad = {
  nombre: string;
  significa: string;
  quien: Quien;
  como: string;
  noHacer?: string;
};

export type Diccionario = {
  id: string;
  transportadora: string;
  pais: string;
  fuente: string;
  drive?: string;
  plazos: string[];
  estados: [string, string][];
  novedades: Novedad[];
};
