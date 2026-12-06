import { AlertTriangle, CalendarDays, MapPin, PackageOpen, UsersRound } from "lucide-react";
import { decimal, number, percentage, type summary } from "../lib/metrics";

export function KpiCards({ totals }: { totals: ReturnType<typeof summary> }) {
  const primary = totals.mainProduct;
  const cards = [
    { label: "Familias encuestadas", value: number(totals.total), note: "Entrevistas en el periodo", icon: UsersRound, color: "blue" },
    { label: "Distritos críticos", value: number(totals.criticalDistricts), note: `De ${number(totals.districts)} distritos con datos`, icon: MapPin, color: "red" },
    { label: "Familias en estado crítico", value: totals.total ? percentage(totals.criticalPercent) : "—", note: `${number(totals.critical)} familias con menos de 10 productos`, icon: AlertTriangle, color: "red" },
    { label: "Mayor déficit", value: primary?.name ?? "—", note: primary ? `${number(primary.missing)} familias sin el producto` : "Sin déficit registrado", icon: PackageOpen, color: "blue" },
    { label: "Promedio diario", value: totals.total ? decimal(totals.dailyAverage) : "—", note: "Encuestas por día seleccionado", icon: CalendarDays, color: "blue" },
  ];

  return (
    <dl aria-label="Indicadores principales" className="kpi-grid">
      {cards.map(({ label, value, note, icon: Icon, color }, index) => <div className="panel kpi" key={label}>
        <div className="flex items-center gap-2.5">
          <span className={`tile-icon ${color === "red" ? "tile-red" : ""}`}><Icon size={17} aria-hidden="true" /></span>
          <dt className="text-sm font-semibold text-[#46556b]">{label}</dt>
        </div>
        <dd className={`kpi-value ${index === 3 ? "kpi-product" : ""} ${color === "red" ? "text-[#ac392b]" : "text-navy"}`}>{value}</dd>
        <dd className="mt-1 text-[13px] leading-snug text-[#526177]">{note}</dd>
      </div>)}
    </dl>
  );
}
