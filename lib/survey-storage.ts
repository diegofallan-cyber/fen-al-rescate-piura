import { DEPARTMENT, PIURA } from "../data/piura";
import { meetsProductMinimum } from "./products";
import type { Survey } from "./surveys";

type Household = Pick<Survey, "province" | "district" | "available">;
type ManualSurvey = Household & { recordedAt: string; document?: string };
export type ImportedSurvey = Household & Pick<Survey, "date" | "document">;
export type RecordedSurvey = Survey & { recordedAt: string };

const manualPrefix = "fen-piura:survey:";
const importsKey = "fen-piura:excel-surveys";
const changeEvent = "fen-piura:surveys-changed";
const dateInLima = new Intl.DateTimeFormat("en-CA", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/Lima",
});

export function surveyDateInLima(instant: string) {
  const parts = dateInLima.formatToParts(new Date(instant));
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

function dashboardSurvey(survey: ImportedSurvey, surveyorDni: string, source: "formulario" | "excel", recordedAt: string): RecordedSurvey {
  const city = PIURA.find(({ province }) => province === survey.province)?.city ?? survey.province;
  const productCount = survey.available.length;
  return {
    ...survey, surveyorDni, source, recordedAt, city, department: DEPARTMENT,
    productCount, meetsMinimum: meetsProductMinimum(productCount),
  };
}

export function saveRecordedSurvey(dni: string, survey: Household & Pick<Survey, "document">) {
  const key = `${manualPrefix}${dni}:${crypto.randomUUID()}`;
  localStorage.setItem(key, JSON.stringify({ ...survey, recordedAt: new Date().toISOString() }));
  window.dispatchEvent(new Event(changeEvent));
}

function readImports(): Record<string, RecordedSurvey> {
  return JSON.parse(localStorage.getItem(importsKey) ?? "{}");
}

export async function saveImportedSurveys(dni: string, rows: readonly ImportedSurvey[]) {
  const save = () => {
    const imports = readImports();
    const now = new Date().toISOString();
    let added = 0;
    let updated = 0;
    for (const row of rows) {
      const key = `${row.date}:${row.document}`;
      const previous = imports[key];
      if (previous) updated += 1;
      else added += 1;
      imports[key] = dashboardSurvey(row, previous?.surveyorDni ?? dni, "excel", now);
    }
    localStorage.setItem(importsKey, JSON.stringify(imports));
    window.dispatchEvent(new Event(changeEvent));
    return { added, updated };
  };

  return navigator.locks ? navigator.locks.request(importsKey, save) : save();
}

export function readRecordedSurveys(dni?: string): RecordedSurvey[] {
  const manual = Object.keys(localStorage).filter((key) => key.startsWith(manualPrefix)).flatMap((key) => {
    const [surveyorDni, id] = key.slice(manualPrefix.length).split(":");
    if (dni && surveyorDni !== dni) return [];
    const record = JSON.parse(localStorage.getItem(key) ?? "null") as ManualSurvey | null;
    if (!record) return [];
    const { recordedAt, document, ...survey } = record;
    return [dashboardSurvey({
      ...survey, date: surveyDateInLima(recordedAt), document: document ?? `REG-${id}`,
    }, surveyorDni, "formulario", recordedAt)];
  });
  const imported = Object.values(readImports()).filter((row) => !dni || row.surveyorDni === dni);
  return [...manual, ...imported].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}

export function subscribeToRecordedSurveys(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changeEvent, onChange);
  };
}
