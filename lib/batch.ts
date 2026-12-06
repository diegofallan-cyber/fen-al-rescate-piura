import { districtKey, PIURA } from "../data/piura";
import { evaluateAvailability, PRODUCTS } from "./products";
import { validDni } from "./surveyors";

export const BATCH_HEADERS = ["dni entrevista", "Provincia", "Distrito", ...PRODUCTS.map(({ name }) => name)];

const locations = new Set(PIURA.flatMap(({ province, districts }) =>
  districts.map((district) => districtKey(province, district))
));

function cellText(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value).trim().normalize("NFC") : "";
}

const normalizeHeader = (value: unknown) => cellText(value).toLocaleLowerCase("es");

export function analyzeBatch([header = [], ...rows]: readonly (readonly unknown[])[]) {
  const columns = new Map<string, number>();
  header.forEach((value, index) => {
    const name = normalizeHeader(value);
    if (!name) return;
    if (columns.has(name)) throw new Error("Excel contiene nombres de columna repetidos.");
    columns.set(name, index);
  });
  const missingColumn = BATCH_HEADERS.find((name) => !columns.has(normalizeHeader(name)));
  if (missingColumn) throw new Error(`No se encontró la columna «${missingColumn}». Usa la plantilla de Excel.`);
  let total = 0;

  const territories = new Map<string, { province: string; district: string; total: number; critical: number }>();
  const deficits = new Map<string, number>();
  let critical = 0;
  rows.forEach((row, index) => {
    if (row.every((cell) => cell === null || cell === undefined || cell === "")) return;
    const rowNumber = index + 2;
    const value = (name: string) => cellText(row[columns.get(normalizeHeader(name))!]);
    if (!validDni(value("dni entrevista"))) {
      throw new Error(`Fila ${rowNumber}: «dni entrevista» debe contener ocho dígitos. Usa texto para conservar los ceros iniciales.`);
    }
    const province = value("Provincia");
    const district = value("Distrito");
    const key = districtKey(province, district);
    if (!locations.has(key)) throw new Error(`Fila ${rowNumber}: ${district || "el distrito"} no corresponde a la provincia indicada.`);

    const available = new Set<string>();
    for (const { id, name } of PRODUCTS) {
      const answer = value(name).toLocaleLowerCase("es");
      if (answer === "sí" || answer === "si") available.add(id);
      else if (answer !== "no") throw new Error(`Fila ${rowNumber}: indica Sí o No en «${name}».`);
    }
    const result = evaluateAvailability(available);
    const territory = territories.get(key) ?? { province, district, total: 0, critical: 0 };
    territory.total += 1;
    total += 1;
    if (!result.meetsMinimum) {
      critical += 1;
      territory.critical += 1;
      for (const { id } of result.missing) deficits.set(id, (deficits.get(id) ?? 0) + 1);
    }
    territories.set(key, territory);
  });

  if (!total) throw new Error("El archivo debe contener al menos una encuesta.");
  const priorities = PRODUCTS.map(({ id, name }) => ({ id, name, count: deficits.get(id) ?? 0 }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"))
    .slice(0, 5);
  const districts = [...territories.values()].sort((a, b) => b.critical - a.critical || a.district.localeCompare(b.district, "es"));
  return { total, critical, priorities, districts };
}
