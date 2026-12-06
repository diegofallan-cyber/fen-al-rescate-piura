"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, CircleCheck, ClipboardCheck, RotateCcw } from "lucide-react";
import { PIURA } from "../data/piura";
import { evaluateAvailability, MIN_PRODUCTS, PRODUCTS } from "../lib/products";

export function AvailabilityForm() {
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [result, setResult] = useState<ReturnType<typeof evaluateAvailability> | null>(null);
  const area = PIURA.find((entry) => entry.province === province);

  function setProduct(id: string, checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    setResult(null);
  }

  function evaluate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (district) setResult(evaluateAvailability(selected));
  }

  function reset() {
    setProvince("");
    setDistrict("");
    setSelected(new Set());
    setResult(null);
  }

  return (
    <div className="evaluation-grid">
      <form className="panel evaluation-form" onSubmit={evaluate} onReset={reset}>
        <div className="panel-heading">
          <div><h2>Ubicación de la familia</h2><p>Departamento de Piura</p></div>
        </div>
        <div className="evaluation-fields">
          <div className="filter-field">
            <label htmlFor="evaluation-province">Provincia</label>
            <select id="evaluation-province" value={province} required onChange={(event) => {
              setProvince(event.target.value);
              setDistrict("");
              setResult(null);
            }}>
              <option value="">Selecciona una provincia</option>
              {PIURA.map((entry) => <option key={entry.province}>{entry.province}</option>)}
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="evaluation-district">Distrito</label>
            <select id="evaluation-district" value={district} required disabled={!area} onChange={(event) => {
              setDistrict(event.target.value);
              setResult(null);
            }}>
              <option value="">Selecciona un distrito</option>
              {area?.districts.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
        </div>
        <fieldset>
          <legend>Productos disponibles</legend>
          <p className="evaluation-note mb-3">Deja desmarcados los productos que le faltan.</p>
          <div className="product-grid">
            {PRODUCTS.map(({ id, name, description }) => <label className="product-choice" key={id}>
              <input type="checkbox" checked={selected.has(id)} onChange={(event) => setProduct(id, event.target.checked)} />
              <span>{name}{name !== description && <small>{description}</small>}</span>
            </label>)}
          </div>
        </fieldset>
        <div className="evaluation-actions">
          <span>{selected.size} de {PRODUCTS.length} seleccionados</span>
          <button type="submit" className="export-button"><ClipboardCheck size={17} aria-hidden="true" /> Evaluar abastecimiento</button>
          <button type="reset" className="reset-button"><RotateCcw size={15} aria-hidden="true" /> Limpiar</button>
        </div>
      </form>
      <section className="panel evaluation-result" aria-labelledby="result-title">
        <div className="panel-heading"><div><h2 id="result-title">Resultado</h2></div></div>
        <div role="status" aria-atomic="true">
          {result ? <>
            <p className="evaluation-note">{district} · {province}</p>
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
          </> : <p className="evaluation-note">Completa la ubicación y ejecuta la evaluación para ver el estado de la familia.</p>}
        </div>
        {result && <>
          <h3 className="missing-title">Productos faltantes ({result.missing.length})</h3>
          {result.missing.length ? <ul className="missing-list">
            {result.missing.map(({ id, name }) => <li key={id}>{name}</li>)}
          </ul> : <p className="evaluation-note">La familia tiene los 40 productos de la lista.</p>}
        </>}
      </section>
    </div>
  );
}
