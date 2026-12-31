"use client";

import { useState } from "react";

/** Logo de la plataforma. Si no carga, no deja hueco: el nombre siempre va al lado. */
export function Logo({ src }: { src: string }) {
  const [mal, setMal] = useState(false);
  if (mal) return null;
  // La falla puede ocurrir antes de que la página tome control: por eso también se revisa al montar.
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="prop-logo"><img src={src} alt="" ref={(i) => { if (i?.complete && !i.naturalWidth) setMal(true); }} onError={() => setMal(true)} /></span>;
}
