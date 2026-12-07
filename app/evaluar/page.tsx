import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck, Droplets, Upload } from "lucide-react";
import { AvailabilityForm } from "../../components/availability-form";
import { SignOut } from "../../components/surveyor-session";

export const metadata: Metadata = { title: "Evaluar abastecimiento | FEN al Rescate – Piura" };

export default function EvaluationPage() {
  return <>
    <header className="masthead">
      <div className="shell masthead-inner">
        <Link href="/" className="brand"><span className="brand-icon"><Droplets size={21} aria-hidden="true" /></span>FEN al Rescate</Link>
        <Link href="/" className="text-sm font-semibold underline underline-offset-4">Volver al dashboard</Link>
      </div>
    </header>
    <main className="shell dashboard evaluation">
      <div className="intro">
        <div>
          <span className="tile-icon mb-3"><ClipboardCheck size={19} aria-hidden="true" /></span>
          <h1>Evaluar abastecimiento</h1>
          <p className="intro-subtitle">Ingresa el DNI del encuestado, selecciona el distrito y marca los productos que tiene la familia.</p>
        </div>
        <div className="intro-actions">
          <Link href="/evaluar/resumen" className="export-button secondary-action">Mis encuestas</Link>
          <Link href="/evaluar/lote" className="export-button secondary-action">
            <Upload size={17} aria-hidden="true" /> Evaluar un lote de Excel
          </Link>
          <SignOut />
        </div>
      </div>
      <AvailabilityForm />
    </main>
  </>;
}
