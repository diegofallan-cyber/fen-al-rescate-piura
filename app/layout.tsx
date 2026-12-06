import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "FEN al Rescate – Piura",
  description: "Panel de monitoreo simulado de abastecimiento familiar en Piura.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es-PE"><body>{children}</body></html>;
}
