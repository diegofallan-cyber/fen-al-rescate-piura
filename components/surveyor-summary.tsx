"use client";

import { useState } from "react";
import { AlertTriangle, CircleCheck } from "lucide-react";
import { number } from "../lib/metrics";
import { evaluateAvailability, MIN_PRODUCTS, PRODUCTS } from "../lib/products";
import { readRecordedSurveys, type RecordedSurvey } from "../lib/survey-storage";
import { surveysByProvince } from "../lib/surveyors";
import { useSurveyor } from "./surveyor-session";

export function SurveyorSummary({ simulated }: {
  simulated: readonly { surveyorDni: string; province: string }[];
}) {
  const dni = useSurveyor();
  const [history] = useState(() => {
    try {
      return { records: readRecordedSurveys(dni), error: false };
    } catch {
      return { records: [] as RecordedSurvey[], error: true };
    }
  });
  const assigned = simulated.filter((row) => row.surveyorDni === dni);
  const totals = surveysByProvince([...assigned, ...history.records]);
  const latest = history.records[0];
  const result = latest ? evaluateAvailability(new Set(latest.available)) : null;

  return <div className="evaluation-grid">
    <section className="panel evaluation-form" aria-labelledby="history-title">
      <div className="panel-heading"><div>
        <h2 id="history-title">Encuestas realizadas</h2>
        <p>Usuario {dni}</p>
      </div></div>
      <p className="kpi-value text-navy" role="status">{number(assigned.length + history.records.length)} en total</p>
      <p className="evaluation-note mb-4 mt-2">{number(history.records.length)} registradas en este navegador · {number(assigned.length)} simuladas</p>
      {history.error && <p role="alert" className="mb-4 text-sm font-semibold text-[#a93627]">No se pudo leer el historial local.</p>}
      {totals.length ? <div className="table-scroll" role="region" tabIndex={0} aria-label="Encuestas por provincia">
        <table className="!min-w-0">
          <thead><tr><th scope="col" className="!text-left">Provincia</th><th scope="col">Encuestas realizadas</th></tr></thead>
          <tbody>{totals.map(({ province, count }) => <tr key={province}>
            <th scope="row">{province}</th><td>{number(count)}</td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="evaluation-note">Todavía no tienes encuestas registradas.</p>}
    </section>
    {latest && result && <section className="panel evaluation-result" aria-labelledby="latest-title">
      <div className="panel-heading"><div><h2 id="latest-title">Última encuesta registrada</h2></div></div>
      <p className="evaluation-note">{latest.district} · {latest.province}</p>
      <div className={`evaluation-status ${result.meetsMinimum ? "supply-ready" : "supply-critical"}`}>
        {result.meetsMinimum ? <CircleCheck size={22} aria-hidden="true" /> : <AlertTriangle size={22} aria-hidden="true" />}
        <div>
          <strong>{result.meetsMinimum ? "Abastecido" : "Estado crítico"}</strong>
          <p>{result.availableCount} de {PRODUCTS.length} productos disponibles</p>
        </div>
      </div>
      <p className="evaluation-note">{result.meetsMinimum
        ? `La familia alcanza el mínimo de ${MIN_PRODUCTS} productos.`
        : `Necesita ${result.shortfall} ${result.shortfall === 1 ? "producto adicional" : "productos adicionales"} para alcanzar el mínimo de ${MIN_PRODUCTS}.`}</p>
      <h3 className="missing-title">Productos faltantes ({result.missing.length})</h3>
      {result.missing.length ? <ul className="missing-list">{result.missing.map(({ id, name }) => <li key={id}>{name}</li>)}</ul>
        : <p className="evaluation-note">La familia tiene los 40 productos de la lista.</p>}
    </section>}
  </div>;
}
