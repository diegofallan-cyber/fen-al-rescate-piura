"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, RotateCcw } from "lucide-react";
import { PIURA } from "../data/piura";
import { PRODUCTS } from "../lib/products";
import { saveRecordedSurvey } from "../lib/survey-storage";
import { validDni } from "../lib/surveyors";
import { useSurveyor } from "./surveyor-session";

export function AvailabilityForm() {
  const [respondentDni, setRespondentDni] = useState("");
  const [invalidDni, setInvalidDni] = useState(false);
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const dni = useSurveyor();
  const area = PIURA.find((entry) => entry.province === province);

  function setProduct(id: string, checked: boolean) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dni || !district || saving) return;
    if (!validDni(respondentDni)) {
      setInvalidDni(true);
      return;
    }
    setSaving(true);
    setError("");
    try {
      saveRecordedSurvey(dni, { document: respondentDni, province, district, available: [...selected] });
      router.push("/evaluar/resumen");
    } catch {
      setError("No se pudo guardar la encuesta en este navegador. Vuelve a intentarlo.");
      setSaving(false);
    }
  }

  function reset() {
    setRespondentDni("");
    setInvalidDni(false);
    setProvince("");
    setDistrict("");
    setSelected(new Set());
    setError("");
  }

  return (
      <form className="panel evaluation-form" onSubmit={register} onReset={reset}>
        <div className="panel-heading">
          <div><h2>Datos de la familia</h2><p>Departamento de Piura</p></div>
        </div>
        <div className="evaluation-fields">
          <div className="filter-field">
            <label htmlFor="respondent-dni">DNI del encuestado (8 dígitos)</label>
            <input id="respondent-dni" type="text" inputMode="numeric" pattern="[0-9]{8}"
              autoComplete="off" value={respondentDni} required
              aria-invalid={invalidDni} aria-describedby={invalidDni ? "respondent-dni-error" : undefined}
              onInvalid={() => setInvalidDni(true)}
              onChange={(event) => {
                setRespondentDni(event.target.value);
                setInvalidDni(false);
              }} />
            {invalidDni && <p id="respondent-dni-error" role="alert" className="text-[#a93627]">
              Ingresa exactamente ocho dígitos.
            </p>}
          </div>
          <div className="filter-field">
            <label htmlFor="evaluation-province">Provincia</label>
            <select id="evaluation-province" value={province} required onChange={(event) => {
              setProvince(event.target.value);
              setDistrict("");
            }}>
              <option value="">Selecciona una provincia</option>
              {PIURA.map((entry) => <option key={entry.province}>{entry.province}</option>)}
            </select>
          </div>
          <div className="filter-field">
            <label htmlFor="evaluation-district">Distrito</label>
            <select id="evaluation-district" value={district} required disabled={!area} onChange={(event) => {
              setDistrict(event.target.value);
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
          <button type="submit" className="export-button" disabled={saving}>
            <ClipboardCheck size={17} aria-hidden="true" /> {saving ? "Registrando…" : "Registrar encuesta"}
          </button>
          <button type="reset" className="reset-button" disabled={saving}><RotateCcw size={15} aria-hidden="true" /> Limpiar</button>
        </div>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#a93627]">{error}</p>}
      </form>
  );
}
