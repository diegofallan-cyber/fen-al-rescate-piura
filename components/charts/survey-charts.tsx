import type { ReactNode } from "react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { number, percentage, type dailyTotals, type productDeficits, type territoryTotals } from "../../lib/metrics";

const BLUE = "#274b71";
const RED = "#bd4a39";
const SILVER = "#aebed1";
const AXIS = { fill: "#526177", fontSize: 12 };
const TOOLTIP = { border: "1px solid #dce4ee", borderRadius: 10, boxShadow: "0 6px 24px #14284217", fontSize: 13 };
const GRID = "#e7edf4";

function ChartHeading({ id, title, description, children }: {
  id: string; title: string; description: string; children?: ReactNode;
}) {
  return <div className="panel-heading">
    <div><h2 id={id}>{title}</h2><p>{description}</p></div>
    {children}
  </div>;
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return <div className="legend">{items.map(({ label, color }) => <span key={label}>
    <span className="legend-mark" style={{ backgroundColor: color }} />{label}
  </span>)}</div>;
}

export function DailyChart({ data }: { data: ReturnType<typeof dailyTotals> }) {
  return <section aria-labelledby="daily-title" className="panel chart-panel xl:col-span-2">
    <ChartHeading id="daily-title" title="Evolución diaria" description="Familias encuestadas y familias con menos de 10 productos." />
    <Legend items={[{ label: "Total de encuestas", color: BLUE }, { label: "En estado crítico", color: RED }]} />
    <div className="min-w-0">
      <ResponsiveContainer width="100%" height={255} minWidth={0}>
        <LineChart data={data} margin={{ top: 12, right: 15, left: 0, bottom: 4 }} accessibilityLayer>
          <CartesianGrid stroke={GRID} vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} tickMargin={10} padding={{ left: 8, right: 8 }} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} width={40} />
          <Tooltip contentStyle={TOOLTIP} formatter={(value) => number(Number(value))} />
          <Line type="linear" dataKey="total" name="Total de encuestas" stroke={BLUE} strokeWidth={3} dot={{ r: 4, fill: BLUE, strokeWidth: 0 }} isAnimationActive={false} />
          <Line type="linear" dataKey="critical" name="En estado crítico" stroke={RED} strokeWidth={3} dot={{ r: 4, fill: RED, strokeWidth: 0 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </section>;
}

function BarFrame({ children, label }: { children: ReactNode; label: string }) {
  return <div role="region" aria-label={label} tabIndex={0} className="chart-scroll">{children}</div>;
}

export function DeficitChart({ data }: { data: ReturnType<typeof productDeficits> }) {
  return <section aria-labelledby="deficit-title" className="panel chart-panel xl:col-span-2">
    <ChartHeading id="deficit-title" title="Productos con mayor déficit" description="Familias que carecen de cada producto. Desplaza el gráfico para ver los 40." />
    <BarFrame label="Ranking de los 40 productos">
      <ResponsiveContainer width="100%" height={data.length * 31 + 28} minWidth={330}>
        <BarChart layout="vertical" data={data} margin={{ top: 2, right: 12, bottom: 4, left: 0 }} accessibilityLayer>
          <CartesianGrid stroke={GRID} horizontal={false} strokeDasharray="4 4" />
          <XAxis orientation="top" type="number" allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" width={134} tick={AXIS} tickLine={false} axisLine={false} interval={0}
            tickFormatter={(name: string) => name.length > 21 ? name.slice(0, 19).trimEnd() + "…" : name} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "#ecf2f8" }} formatter={(value) => number(Number(value))} />
          <Bar dataKey="missing" name="Familias sin el producto" fill={BLUE} radius={[0, 4, 4, 0]} barSize={14} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </BarFrame>
  </section>;
}

export function TerritoryChart({ data, level, onLevel }: {
  data: ReturnType<typeof territoryTotals>;
  level: "province" | "district";
  onLevel: (level: "province" | "district") => void;
}) {
  return <section aria-labelledby="territory-title" className="panel chart-panel xl:col-span-2">
    <ChartHeading id="territory-title" title="Abastecimiento por territorio"
      description="Distribución porcentual de las familias encuestadas.">
      <div className="self-start">
        <label htmlFor="territory-level" className="sr-only">Nivel territorial</label>
        <select id="territory-level" className="compact-select" value={level} onChange={(event) => onLevel(event.target.value as typeof level)}>
          <option value="province">Provincias</option><option value="district">Distritos</option>
        </select>
      </div>
    </ChartHeading>
    <Legend items={[{ label: "Crítico (< 10)", color: RED }, { label: "Abastecido (≥ 10)", color: SILVER }]} />
    <BarFrame label={level === "province" ? "Gráfico por provincias" : "Gráfico por distritos"}>
      <ResponsiveContainer width="100%" height={data.length * 30 + 30} minWidth={330}>
        <BarChart layout="vertical" data={data} margin={{ top: 0, right: 16, bottom: 4, left: 0 }} accessibilityLayer>
          <CartesianGrid stroke={GRID} horizontal={false} strokeDasharray="4 4" />
          <XAxis orientation="top" type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value) => value + "%"}
            tick={AXIS} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="key" width={119} tick={AXIS} tickLine={false} axisLine={false} interval={0}
            tickFormatter={(key: string) => {
              const name = key.split("/").at(-1) ?? key;
              return name.length > 18 ? name.slice(0, 16).trimEnd() + "…" : name;
            }} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "#ecf2f8" }}
            labelFormatter={(key) => typeof key === "string" ? key.split("/").reverse().join(" · ") : key}
            formatter={(value, label, entry) => {
              const count = entry.dataKey === "criticalPercent" ? entry.payload.critical : entry.payload.supplied;
              return [`${percentage(Number(value))} · ${number(count)} familias`, label];
            }} />
          <Bar dataKey="criticalPercent" name="Crítico" stackId="supply" fill={RED} barSize={15} isAnimationActive={false} />
          <Bar dataKey="suppliedPercent" name="Abastecido" stackId="supply" fill={SILVER} barSize={15} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </BarFrame>
  </section>;
}
