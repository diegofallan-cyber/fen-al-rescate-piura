"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { createContext, useContext, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { DEMO_PASSWORD, validDni } from "../lib/surveyors";

const SESSION_KEY = "fen-piura:surveyor";
const SESSION_EVENT = "fen-piura:session";
const SessionContext = createContext("");

function subscribe(onChange: () => void) {
  window.addEventListener(SESSION_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SESSION_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getDni() {
  try {
    const dni = sessionStorage.getItem(SESSION_KEY) ?? "";
    return validDni(dni) ? dni : "";
  } catch {
    return "";
  }
}

export const useSurveyor = () => useContext(SessionContext);

export function SignOut() {
  const dni = useSurveyor();
  return <button type="button" className="reset-button" onClick={() => {
    sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(SESSION_EVENT));
  }} aria-label={`Cerrar sesión del usuario ${dni}`}>Cerrar sesión</button>;
}

export function SurveyorGate({ children }: { children: ReactNode }) {
  const activeDni = useSyncExternalStore(subscribe, getDni, () => null);
  const [error, setError] = useState("");

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const dni = String(form.get("dni") ?? "").trim();
    if (!validDni(dni) || form.get("password") !== DEMO_PASSWORD) {
      setError("Ingresa un DNI de ocho dígitos y la contraseña asignada.");
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, dni);
      setError("");
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      setError("No se pudo iniciar sesión. Comprueba que el navegador permite guardar datos de sesión.");
    }
  }

  if (activeDni) return <SessionContext.Provider value={activeDni}>{children}</SessionContext.Provider>;
  if (activeDni === null) return <main className="shell dashboard"><p role="status">Cargando acceso al evaluador…</p></main>;

  return <main className="shell dashboard">
    <form className="panel evaluation-form mx-auto max-w-md" onSubmit={signIn}>
      <span className="tile-icon mb-3"><LockKeyhole size={19} aria-hidden="true" /></span>
      <h1 className="text-2xl font-bold text-navy">Ingresar al evaluador</h1>
      <p className="evaluation-note mb-4 mt-1">Usa un DNI de ocho dígitos como usuario.</p>
      <div className="grid gap-3">
        <div className="filter-field">
          <label htmlFor="survey-dni">Usuario (DNI)</label>
          <input id="survey-dni" name="dni" type="text" inputMode="numeric" autoComplete="username"
            minLength={8} maxLength={8} pattern="[0-9]{8}" title="Ocho dígitos" required />
        </div>
        <div className="filter-field">
          <label htmlFor="survey-password">Contraseña</label>
          <input id="survey-password" name="password" type="password" autoComplete="current-password" required />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-[#a93627]">{error}</p>}
      <div className="evaluation-actions">
        <button type="submit" className="export-button">Ingresar</button>
        <Link href="/" className="reset-button">Volver al dashboard</Link>
      </div>
    </form>
  </main>;
}
