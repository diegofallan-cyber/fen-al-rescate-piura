import type { Metadata } from "next";
import Link from "next/link";
import { Droplets } from "lucide-react";
import { SurveyorSummary } from "../../../components/surveyor-summary";
import { SignOut } from "../../../components/surveyor-session";
import { generateSurveys } from "../../../lib/surveys";

export const metadata: Metadata = { title: "Mis encuestas | FEN al Rescate – Piura" };

const simulated = generateSurveys().map(({ surveyorDni, province }) => ({ surveyorDni, province }));

export default function SummaryPage() {
  return <>
    <header className="masthead">
      <div className="shell masthead-inner">
        <Link href="/" className="brand"><span className="brand-icon"><Droplets size={21} aria-hidden="true" /></span>FEN al Rescate</Link>
        <Link href="/" className="text-sm font-semibold underline underline-offset-4">Volver al dashboard</Link>
      </div>
    </header>
    <main className="shell dashboard evaluation">
      <div className="intro">
        <div><h1>Mis encuestas</h1><p className="intro-subtitle">Encuestas realizadas y provincias visitadas.</p></div>
        <div className="intro-actions">
          <Link href="/evaluar" className="export-button">Registrar otra encuesta</Link>
          <SignOut />
        </div>
      </div>
      <SurveyorSummary simulated={simulated} />
    </main>
  </>;
}
