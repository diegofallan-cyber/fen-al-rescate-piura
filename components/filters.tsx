import type { ReactNode } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { DEPARTMENT, PIURA, districtKey } from "../data/piura";
import { DEFAULT_FILTERS, type Filters } from "../lib/metrics";
import { PRODUCTS } from "../lib/products";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <div className="filter-field"><label htmlFor={id}>{label}</label>{children}</div>;
}

export function DashboardFilters({ filters, onChange }: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const provinces = PIURA.filter(({ province }) => !filters.province || filters.province === province);
  const districts = provinces.flatMap(({ province, districts }) =>
    districts.map((district) => ({ province, district }))
  ).sort((a, b) => a.district.localeCompare(b.district, "es"));
  const invalidRange = Boolean(filters.start && filters.end && filters.start > filters.end);

  return (
    <section aria-labelledby="filter-title" className="panel filters">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="filter-title" className="flex items-center gap-2 text-sm font-bold text-navy">
          <SlidersHorizontal size={17} aria-hidden="true" /> Filtros de análisis
        </h2>
        <button type="button" className="reset-button" onClick={() => onChange(DEFAULT_FILTERS)}>
          <RotateCcw size={15} aria-hidden="true" /> Restablecer
        </button>
      </div>
      <div className="filter-grid">
        <Field id="survey-start" label="Desde">
          <input id="survey-start" type="date" value={filters.start} min={DEFAULT_FILTERS.start} max={DEFAULT_FILTERS.end}
            aria-invalid={invalidRange} onChange={(event) => onChange({ ...filters, start: event.target.value })} />
        </Field>
        <Field id="survey-end" label="Hasta">
          <input id="survey-end" type="date" value={filters.end} min={DEFAULT_FILTERS.start} max={DEFAULT_FILTERS.end}
            aria-invalid={invalidRange} onChange={(event) => onChange({ ...filters, end: event.target.value })} />
        </Field>
        <Field id="survey-department" label="Departamento">
          <select id="survey-department" value={filters.department} onChange={(event) =>
            onChange({ ...filters, department: event.target.value, province: "", district: "" })}>
            <option value="">Todos</option><option>{DEPARTMENT}</option>
          </select>
        </Field>
        <Field id="survey-province" label="Provincia">
          <select id="survey-province" value={filters.province} onChange={(event) =>
            onChange({ ...filters, province: event.target.value, district: "" })}>
            <option value="">Todas</option>
            {PIURA.map(({ province }) => <option key={province}>{province}</option>)}
          </select>
        </Field>
        <Field id="survey-district" label="Distrito">
          <select id="survey-district" value={filters.district} onChange={(event) =>
            onChange({ ...filters, district: event.target.value })}>
            <option value="">Todos</option>
            {districts.map(({ province, district }) =>
              <option key={districtKey(province, district)} value={districtKey(province, district)}>
                {district}{filters.province ? "" : " · " + province}
              </option>
            )}
          </select>
        </Field>
        <Field id="survey-status" label="Abastecimiento">
          <select id="survey-status" value={filters.status} onChange={(event) =>
            onChange({ ...filters, status: event.target.value as Filters["status"] })}>
            <option value="">Todos los estados</option>
            <option value="critical">Crítico (&lt; 10)</option>
            <option value="supplied">Abastecido (≥ 10)</option>
          </select>
        </Field>
        <Field id="survey-product" label="Producto faltante">
          <select id="survey-product" value={filters.product} onChange={(event) => onChange({ ...filters, product: event.target.value })}>
            <option value="">Todos los productos</option>
            {PRODUCTS.map(({ id, name, description }) =>
              <option key={id} value={id} title={description}>{name}</option>
            )}
          </select>
        </Field>
      </div>
      {invalidRange && <p role="alert" className="mt-3 text-sm font-medium text-[#a93627]">
        La fecha de inicio debe ser anterior o igual a la fecha final.
      </p>}
    </section>
  );
}
