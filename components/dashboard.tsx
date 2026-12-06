"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, ClipboardCheck, Database, Download, Droplets, MapPin, SearchX } from "lucide-react";
import { DailyChart, DeficitChart, TerritoryChart } from "./charts/survey-charts";
import { DistrictTable } from "./district-table";
import { DashboardFilters } from "./filters";
import { KpiCards } from "./kpi-cards";
import { surveysToCsv } from "../lib/csv";
import {
  dailyTotals, DEFAULT_FILTERS, filterSurveys, productDeficits, selectedDates,
  summary, territoryTotals, topDistricts, number, type Filters,
} from "../lib/metrics";
import type { Survey } from "../lib/surveys";

export function Dashboard({ surveys }: { surveys: Survey[] }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [level, setLevel] = useState<"province" | "district">("province");
  const rows = filterSurveys(surveys, filters);
  const dates = selectedDates(filters.start, filters.end);
  const totals = summary(rows, dates);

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
            <span><CalendarDays size={16} aria-hidden="true" /> Actualización: <time dateTime="2026-12-05">05 dic 2026</time></span>
            <span><Database size={16} aria-hidden="true" /> Fuente: encuestas simuladas</span>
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
      <DashboardFilters filters={filters} onChange={setFilters} />
      <section aria-labelledby="overview-title">
        <div className="section-heading">
          <h2 id="overview-title">Resumen de abastecimiento</h2>
          <span role="status">{number(rows.length)} de {number(surveys.length)} encuestas</span>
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
        <button type="button" className="reset-button" onClick={() => setFilters(DEFAULT_FILTERS)}>Restablecer filtros</button>
      </section>}
      <footer className="footer">Un distrito se considera crítico si el 50 % o más de sus familias encuestadas tiene menos de 10 productos.</footer>
    </main>
  </>;
}
