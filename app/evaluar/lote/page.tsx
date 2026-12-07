import type { Metadata } from "next";
import Link from "next/link";
import { Droplets } from "lucide-react";
import { BatchForm } from "../../../components/batch-form";

export const metadata: Metadata = { title: "Evaluar un lote de Excel | FEN al Rescate – Piura" };

export default function BatchPage() {
  return <>
    <header className="masthead">
      <div className="shell masthead-inner">
        <Link href="/" className="brand"><span className="brand-icon"><Droplets size={21} aria-hidden="true" /></span>FEN al Rescate</Link>
        <Link href="/evaluar" className="text-sm font-semibold underline underline-offset-4">Evaluación individual</Link>
      </div>
    </header>
    <main className="shell dashboard evaluation">
      <div className="intro"><div>
        <h1>Evaluar un lote de Excel</h1>
        <p className="intro-subtitle">Consulta qué distritos y productos requieren atención entre las familias del archivo.</p>
      </div></div>
      <BatchForm />
    </main>
  </>;
}
