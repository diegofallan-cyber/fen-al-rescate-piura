"use client";

import { useState, type FormEvent } from "react";
import { Download, Upload } from "lucide-react";
import { analyzeBatch } from "../lib/batch";
import { number, percent, percentage } from "../lib/metrics";
import { PRODUCTS } from "../lib/products";

const MAX_FILE_BYTES = 2_000_000;

function downloadTemplate() {
  const header = ["Provincia", "Distrito", ...PRODUCTS.map(({ name }) => name)]
    .map((name) => '"' + name.replaceAll('"', '""') + '"').join(",");
  const url = URL.createObjectURL(new Blob(["\uFEFF", header, "\r\n"], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "plantilla-abastecimiento-piura.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BatchForm() {
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReturnType<typeof analyzeBatch> | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || pending) return;
    setError("");
    setResult(null);
    if (file.size > MAX_FILE_BYTES) {
      setError("El archivo supera el límite de 2 MB.");
      return;
    }
    setPending(true);
    try {
      setResult(analyzeBatch(await file.text()));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "No se pudo leer el archivo.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <form className="panel evaluation-form" onSubmit={submit}>
      <div className="panel-heading"><div>
        <h2>Encuestas en CSV</h2>
        <p>Usa una exportación del dashboard o añade una familia por fila en la plantilla. Marca Sí o No en cada producto.</p>
      </div></div>
      <div className="filter-field max-w-xl">
        <label htmlFor="batch-file">Archivo CSV (hasta 2 MB)</label>
        <input id="batch-file" type="file" accept=".csv,text/csv" required disabled={pending} onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setResult(null);
          setError("");
        }} />
      </div>
      <div className="evaluation-actions">
        <button className="export-button" type="submit" disabled={pending}>
          <Upload size={17} aria-hidden="true" />{pending ? "Evaluando…" : "Evaluar archivo"}
        </button>
        <button className="reset-button" type="button" onClick={downloadTemplate}>
          <Download size={17} aria-hidden="true" /> Descargar plantilla
        </button>
      </div>
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-[#a93627]">{error}</p>}
    </form>
    {result && <section className="mt-4 panel evaluation-form" aria-labelledby="batch-title">
      <div className="panel-heading">
        <div><h2 id="batch-title">Resultado del lote</h2>
          <p role="status">{number(result.total)} {result.total === 1 ? "familia evaluada" : "familias evaluadas"} · {number(result.critical)} en estado crítico ({percentage(percent(result.critical, result.total))}) · {number(result.total - result.critical)} con el mínimo</p>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h3 className="missing-title mt-0">Principales faltantes en familias críticas</h3>
          {result.priorities.length ? <ol className="list-decimal space-y-1 pl-5 text-sm">
            {result.priorities.map(({ id, name, count }) => <li key={id}>{name} · {number(count)}</li>)}
          </ol> : <p className="evaluation-note">El lote no contiene familias en estado crítico.</p>}
        </div>
        <div>
          <h3 className="missing-title mt-0">Resultados por distrito</h3>
          <div className="table-scroll" role="region" tabIndex={0} aria-label="Resultados del lote por distrito">
            <table className="!min-w-[330px]">
              <thead><tr><th scope="col">Distrito y provincia</th><th scope="col">Familias</th><th scope="col">Críticas</th><th scope="col">% crítico</th></tr></thead>
              <tbody>{result.districts.map(({ province, district, total, critical }) => <tr key={province + "/" + district}>
                <th scope="row">{district}<span>{province}</span></th>
                <td>{number(total)}</td><td>{number(critical)}</td><td>{percentage(percent(critical, total))}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </section>}
  </>;
}
