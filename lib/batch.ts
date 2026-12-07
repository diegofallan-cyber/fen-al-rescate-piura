import { districtKey, PIURA } from "../data/piura";
import { evaluateAvailability, PRODUCTS } from "./products";
import type { ImportedSurvey } from "./survey-storage";
import { validDni } from "./surveyors";

export const BATCH_HEADERS = ["dia entrevista", "dni entrevista", "Provincia", "Distrito", ...PRODUCTS.map(({ name }) => name)];

const provinces = new Set<string>(PIURA.map(({ province }) => province));
const locations = new Set(PIURA.flatMap(({ province, districts }) =>
  districts.map((district) => districtKey(province, district))
));

function cellText(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim().normalize("NFC") : "";
}

const normalizeHeader = (value: unknown) => cellText(value).toLocaleLowerCase("es");
const expectedHeaders = new Set(BATCH_HEADERS.map(normalizeHeader));
const isBlank = (value: unknown) => value == null || (typeof value === "string" && !value.trim());

export class BatchValidationError extends Error {
  constructor(readonly issues: readonly string[], readonly count: number) {
    super(issues[0]);
  }
}

function columnLetter(index: number) {
  let letter = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letter = String.fromCharCode(65 + (n - 1) % 26) + letter;
  }
  return letter;
}

function interviewDate(value: unknown) {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : "";

  const text = cellText(value);
  const local = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  const iso = local ? `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}` : text;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const parsed = new Date(iso + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : "";
}

export function analyzeBatch([header = [], ...rows]: readonly (readonly unknown[])[]) {
  const issues: string[] = [];
  let issueCount = 0;
  function report(issue: string) {
    issueCount += 1;
    if (issues.length < 20) issues.push(issue);
  }

  const columns = new Map<string, number>();
  const namedPositions = new Set<number>();
  header.forEach((value, index) => {
    const name = normalizeHeader(value);
    if (isBlank(value)) return;
    namedPositions.add(index);
    const position = `Columna ${columnLetter(index)} (fila 1)`;
    if (!expectedHeaders.has(name) || typeof value !== "string") {
      report(`${position}: la cabecera ${name ? `«${cellText(value)}»` : "de esta celda"} no coincide con la plantilla. Corrige el nombre o elimina la columna sobrante.`);
    } else if (columns.has(name)) {
      report(`${position}: la cabecera «${cellText(value)}» está repetida. Conserva una sola columna con ese nombre.`);
    } else {
      columns.set(name, index);
    }
  });

  const unnamedWithData = new Set<number>();
  for (const row of rows) {
    row.forEach((value, index) => {
      if (!namedPositions.has(index) && !isBlank(value)) unnamedWithData.add(index);
    });
  }
  for (const index of unnamedWithData) {
    report(`Columna ${columnLetter(index)} (fila 1): hay datos debajo de una cabecera vacía. Completa el nombre según la plantilla o elimina la columna sobrante.`);
  }
  for (const name of BATCH_HEADERS) {
    if (!columns.has(normalizeHeader(name))) report(`Falta la cabecera «${name}» en la fila 1. Cópiala de la plantilla.`);
  }
  if (issueCount) throw new BatchValidationError(issues, issueCount);

  let total = 0;
  let firstDate = "";
  let lastDate = "";

  const territories = new Map<string, { province: string; district: string; total: number; critical: number }>();
  const deficits = new Map<string, number>();
  const interviews: ImportedSurvey[] = [];
  const interviewKeys = new Set<string>();
  let critical = 0;
  rows.forEach((row, index) => {
    if (row.every(isBlank)) return;
    const previousIssueCount = issueCount;
    const rowNumber = index + 2;
    const position = (name: string) => columns.get(normalizeHeader(name))!;
    const cell = (name: string) => row[position(name)];
    const value = (name: string) => cellText(cell(name));
    const invalid = (name: string, message: string) =>
      report(`Fila ${rowNumber}, columna ${columnLetter(position(name))} («${name}»): ${message}`);
    const date = interviewDate(cell("dia entrevista"));
    if (!date) invalid("dia entrevista", "ingresa una fecha válida en formato DD/MM/AAAA.");
    const document = value("dni entrevista");
    if (!validDni(document)) {
      invalid("dni entrevista", "ingresa ocho dígitos. Usa texto para conservar los ceros iniciales.");
    }
    const province = value("Provincia");
    const district = value("Distrito");
    const key = districtKey(province, district);
    if (!provinces.has(province)) {
      invalid("Provincia", "ingresa el nombre de una provincia de Piura.");
    } else if (!locations.has(key)) {
      invalid("Distrito", `ingresa un distrito de ${province}.`);
    }

    const available = new Set<string>();
    for (const { id, name } of PRODUCTS) {
      const answer = value(name).toLocaleLowerCase("es");
      if (answer === "sí" || answer === "si") available.add(id);
      else if (answer !== "no") invalid(name, "escribe Sí o No.");
    }
    if (issueCount !== previousIssueCount) return;
    const interviewKey = `${date}:${document}`;
    if (interviewKeys.has(interviewKey)) {
      invalid("dni entrevista", "el mismo DNI ya aparece con esta fecha. Conserva una sola fila por entrevista.");
      return;
    }
    interviewKeys.add(interviewKey);
    interviews.push({ date, document, province, district, available: [...available] });
    const result = evaluateAvailability(available);
    const territory = territories.get(key) ?? { province, district, total: 0, critical: 0 };
    territory.total += 1;
    total += 1;
    if (!firstDate || date < firstDate) firstDate = date;
    if (date > lastDate) lastDate = date;
    if (!result.meetsMinimum) {
      critical += 1;
      territory.critical += 1;
      for (const { id } of result.missing) deficits.set(id, (deficits.get(id) ?? 0) + 1);
    }
    territories.set(key, territory);
  });

  if (issueCount) throw new BatchValidationError(issues, issueCount);
  if (!total) throw new Error("El archivo debe contener al menos una encuesta.");
  const priorities = PRODUCTS.map(({ id, name }) => ({ id, name, count: deficits.get(id) ?? 0 }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"))
    .slice(0, 5);
  const districts = [...territories.values()].sort((a, b) => b.critical - a.critical || a.district.localeCompare(b.district, "es"));
  return { total, critical, priorities, districts, firstDate, lastDate, interviews };
}
