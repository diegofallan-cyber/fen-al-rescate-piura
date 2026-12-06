export type RecordedSurvey = {
  province: string;
  district: string;
  available: string[];
  recordedAt: string;
};

const prefix = (dni: string) => `fen-piura:survey:${dni}:`;

export function saveRecordedSurvey(dni: string, survey: Omit<RecordedSurvey, "recordedAt">) {
  const key = prefix(dni) + crypto.randomUUID();
  const recorded = { ...survey, recordedAt: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify(recorded));
}

export function readRecordedSurveys(dni: string): RecordedSurvey[] {
  const records = Object.keys(localStorage).filter((key) => key.startsWith(prefix(dni)))
    .map((key) => JSON.parse(localStorage.getItem(key) ?? "null") as RecordedSurvey | null)
    .filter((record): record is RecordedSurvey => record !== null);
  return records.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
}
