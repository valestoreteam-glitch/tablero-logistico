import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--fuente",
});

export const metadata: Metadata = {
  title: "Tablero logístico en vivo · VALESTORETEAM",
  description: "Despacho, entregas, novedades, devoluciones y flujo de caja de VALESTORETEAM.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={outfit.variable}>{children}</body>
    </html>
  );
}
