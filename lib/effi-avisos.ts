// Avisos que Effi publica por transportadora en su página de novedades. Aquí solo se leen y se ordenan: el texto es de Effi.
import { limpio } from "@/lib/leer-direccion";

export const PAGINAS_EFFI = {
  colombia: { slug: "novedades-colombia", url: "https://www.efficommerce.com/transportadoras/novedades-colombia/" },
  ecuador: { slug: "novedades-ecuador", url: "https://www.efficommerce.com/transportadoras/novedades-ecuador/" },
  "republica-dominicana": { slug: "novedades-r-dominicana", url: "https://www.efficommerce.com/transportadoras/novedades-r-dominicana/" },
  guatemala: { slug: "novedades-guatemala", url: "https://www.efficommerce.com/transportadoras/novedades-guatemala/" },
  "costa-rica": { slug: "costa-rica", url: "https://www.efficommerce.com/transportadoras/costa-rica/" },
} as const;
export type PaisEffi = keyof typeof PAGINAS_EFFI;
export const esPaisEffi = (x: string): x is PaisEffi => Object.hasOwn(PAGINAS_EFFI, x);

export type TipoAviso = "normal" | "informa" | "retraso" | "oficina" | "zona-roja" | "sin-servicio";
export type AvisoEffi = { tipo: TipoAviso; texto: string };
export type AvisosTransportadora = { transportadora: string; avisos: AvisoEffi[] };
export type RespuestaAvisos = { /** Cuándo se leyó la página de Effi. */ leido: string; url: string; transportadoras: AvisosTransportadora[] };

const NOMBRES: [RegExp, string][] = [
  [/coordinadora/, "Coordinadora"], [/inter-rapidisimo/, "Interrapidísimo"], [/domina/, "Domina"], [/servientrega/, "Servientrega"], [/envia/, "Envía"], [/tcc/, "TCC"],
  [/laarcourier/, "Laarcourier"], [/gintracom/, "Gintracom"], [/cargo-expreso/, "Cargo Expreso"], [/red-logistic/, "Red Logistic"], [/moovin/, "Moovin"],
];
// Frases de cortesía que no le dicen nada a quien opera.
const CORTESIA = /^(agradecemos|nuestro equipo|nuestro aliado|estaremos atentos|informamos las siguientes novedades)/i;
const ENTIDADES: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ndash: "–", mdash: "—" };

const aTexto = (html: string) => html
  .replace(/<br\s*\/?>|<\/(p|div|li)>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (t, n: string) => ENTIDADES[n.toLowerCase()] ?? t);

export function tipoDe(texto: string): TipoAviso {
  const t = limpio(texto);
  if (/^(se encuentra )?operando con normalidad/.test(t)) return "normal";
  if (/^barrios zona roja/.test(t)) return "zona-roja";
  if (/se habilito (nuevamente )?la oficina/.test(t)) return "informa";
  if (/sin servicio|sin cubrimiento|sin operacion|no es posible realizar entregas|suspension temporal|agencias cerradas/.test(t)) return "sin-servicio";
  if (/(entregas?|envios?|pedidos?|unidades|guias).*(oficina|punto droop)|entrega en oficina|solo en oficina/.test(t) && !/no cuentan? .*oficina/.test(t)) return "oficina";
  return "retraso";
}

/** Saca los avisos de la página de Effi: cada uno es un texto seguido del logo de su transportadora. */
export function leerAvisos(html: string): AvisosTransportadora[] {
  const salida: AvisosTransportadora[] = [];
  for (const parte of html.split(/class="elementor-testimonial__text"[^>]*>/).slice(1)) {
    const logo = parte.match(/<img[^>]+?(?:data-src|src)="([^"]+)"/)?.[1]?.split("/").pop() ?? "";
    const transportadora = NOMBRES.find(([r]) => r.test(logo))?.[1] ?? "Otra transportadora";
    const lineas = aTexto(parte.split(/<div class="elementor-testimonial__footer"/)[0]).split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter((x) => x && !CORTESIA.test(x));
    const textos: string[] = [];
    for (const l of lineas) {
      if (l.startsWith("■") || !textos.length) textos.push(l.replace(/^■\s*/, ""));
      else textos[textos.length - 1] += `\n${l}`;
    }
    const grupo = salida.find((x) => x.transportadora === transportadora) ?? { transportadora, avisos: [] };
    if (!grupo.avisos.length) salida.push(grupo);
    // Effi repite el mismo aviso cuando hay una sola transportadora.
    for (const texto of textos) if (texto && !grupo.avisos.some((a) => a.texto === texto)) grupo.avisos.push({ tipo: tipoDe(texto), texto });
  }
  return salida.filter((x) => x.avisos.length);
}
