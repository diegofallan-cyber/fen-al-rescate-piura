import { number, percentage, shortDate, spansYears, type topDistricts } from "../lib/metrics";

export function DistrictTable({ data, dates }: { data: ReturnType<typeof topDistricts>; dates: readonly string[] }) {
  const withYear = spansYears(dates);
  return <section aria-labelledby="district-title" className="panel chart-panel xl:col-span-2">
    <div className="panel-heading">
      <div><h2 id="district-title">Top 10 distritos prioritarios</h2>
        <p>Ordenados por porcentaje de familias en estado crítico.</p></div>
    </div>
    {data.length ? <div role="region" aria-label="Tabla de distritos prioritarios" tabIndex={0} className="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col" rowSpan={2}>Distrito y provincia</th>
            <th scope="colgroup" colSpan={dates.length}>Encuestas diarias</th>
            <th scope="col" rowSpan={2}>Total</th>
            <th scope="col" rowSpan={2}>Familias críticas</th>
            <th scope="col" rowSpan={2}>% crítico</th>
            <th scope="col" rowSpan={2}>Principal faltante</th>
          </tr>
          <tr>{dates.map((date) => <th key={date} scope="col">{shortDate(date, withYear)}</th>)}</tr>
        </thead>
        <tbody>{data.map((area) => <tr key={area.key}>
          <th scope="row">{area.district}<span>{area.province}</span></th>
          {area.daily.map((day) => <td key={day.date}>{number(day.total)}</td>)}
          <td className="font-semibold">{number(area.total)}</td>
          <td>{number(area.critical)}</td>
          <td><span className="severity-pill">{percentage(area.criticalPercent)}</span></td>
          <td>{area.mainProduct?.name ?? "—"}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="table-empty">La selección no contiene distritos que alcancen el umbral crítico.</p>}
  </section>;
}
