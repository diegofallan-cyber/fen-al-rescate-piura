"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, ClipboardCheck, Database, Download, Droplets, MapPin, SearchX } from "lucide-react";
import { DailyChart, DeficitChart, TerritoryChart } from "./charts/survey-charts";
import { DistrictTable } from "./district-table";
import { DashboardFilters } from "./filters";
import { KpiCards } from "./kpi-cards";
import { surveysToCsv } from "../lib/csv";
import {
  dailyTotals, DEFAULT_FILTERS, filterSurveys, productDeficits, selectedDates,
  summary, surveyDates, territoryTotals, topDistricts, number, type Filters,
} from "../lib/metrics";
import { readRecordedSurveys, subscribeToRecordedSurveys, surveyDateInLima, type RecordedSurvey } from "../lib/survey-storage";
import type { Survey } from "../lib/surveys";

const defaultFilters = { ...DEFAULT_FILTERS, start: "", end: "" };
const updateDateLabel = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeZone: "UTC" });

export function Dashboard({ surveys }: { surveys: Survey[] }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [level, setLevel] = useState<"province" | "district">("province");
  const [recorded, setRecorded] = useState<RecordedSurvey[]>([]);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    function refresh() {
      try {
        setRecorded(readRecordedSurveys());
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }
    const unsubscribe = subscribeToRecordedSurveys(refresh);
    refresh();
    return unsubscribe;
  }, []);

  const allSurveys = [...surveys, ...recorded];
  const availableDates = surveyDates(allSurveys);
  const range = { start: availableDates[0], end: availableDates[availableDates.length - 1] };
  const visibleFilters = { ...filters, start: filters.start || range.start, end: filters.end || range.end };
  const rows = filterSurveys(allSurveys, visibleFilters);
  const dates = selectedDates(visibleFilters.start, visibleFilters.end, availableDates);
  const totals = summary(rows, dates);
  const lastRecord = recorded[0];
  const lastUpdate = lastRecord
    ? [DEFAULT_FILTERS.end, surveyDateInLima(lastRecord.recordedAt)].sort()[1]
    : DEFAULT_FILTERS.end;

  function exportCsv() {
    const blob = new Blob([surveysToCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fen-piura-${dates[0]}-a-${dates.at(-1)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <>
    <a href="#contenido" className="skip-link">Ir al contenido</a>
    <header className="masthead">
      <div className="shell masthead-inner">
        <div className="brand"><span className="brand-icon"><Droplets size={21} aria-hidden="true" /></span>FEN al Rescate</div>
        <span className="region"><MapPin size={16} aria-hidden="true" /> PIURA, PERÚ</span>
      </div>
    </header>
    <main id="contenido" className="shell dashboard">
      <div className="intro">
        <div>
          <h1>FEN al Rescate <span>– Piura</span></h1>
          <p className="intro-subtitle">Monitoreo del abastecimiento familiar ante El Niño costero</p>
          <div className="metadata">
            <span><CalendarDays size={16} aria-hidden="true" /> Actualización: <time dateTime={lastUpdate}>{updateDateLabel.format(new Date(lastUpdate))}</time></span>
            <span><Database size={16} aria-hidden="true" /> Fuente: {number(surveys.length)} simuladas{recorded.length > 0 && ` y ${number(recorded.length)} guardadas en este navegador`}</span>
          </div>
        </div>
        <div className="intro-actions">
          <Link href="/evaluar" className="export-button">
            <ClipboardCheck size={18} aria-hidden="true" /> Evaluar abastecimiento
          </Link>
          <button className="export-button secondary-action" type="button" onClick={exportCsv} disabled={!rows.length}>
            <Download size={18} aria-hidden="true" /> Exportar CSV
          </button>
        </div>
      </div>
      {storageError && <p role="alert" className="mb-4 text-sm font-semibold text-[#a93627]">No se pudieron leer las encuestas guardadas en este navegador.</p>}
      <DashboardFilters filters={visibleFilters} range={range} onReset={() => setFilters(defaultFilters)}
        onChange={(changes) => setFilters((current) => ({ ...current, ...changes }))} />
      <section aria-labelledby="overview-title">
        <div className="section-heading">
          <h2 id="overview-title">Resumen de abastecimiento</h2>
          <span role="status">{number(rows.length)} de {number(allSurveys.length)} encuestas</span>
        </div>
        <KpiCards totals={totals} />
      </section>
      {rows.length ? <div className="chart-grid">
        <DailyChart data={dailyTotals(rows, dates)} />
        <DeficitChart data={productDeficits(rows)} />
        <TerritoryChart data={territoryTotals(rows, level)} level={level} onLevel={setLevel} />
        <DistrictTable data={topDistricts(rows, dates)} dates={dates} />
      </div> : <section className="panel empty" aria-labelledby="empty-title">
        <span className="tile-icon"><SearchX size={22} aria-hidden="true" /></span>
        <h2 id="empty-title">No hay encuestas para esta selección</h2>
        <p>Prueba con otro rango de fechas o modifica los filtros.</p>
        <button type="button" className="reset-button" onClick={() => setFilters(defaultFilters)}>Restablecer filtros</button>
      </section>}
      <footer className="footer">Un distrito se considera crítico si el 50 % o más de sus familias encuestadas tiene menos de 10 productos.</footer>
    </main>
  </>;
}
