import { parse } from "csv-parse/browser/esm/sync";
import { districtKey, PIURA } from "../data/piura";
import { evaluateAvailability, PRODUCTS } from "./products";

const locations = new Set(PIURA.flatMap(({ province, districts }) =>
  districts.map((district) => districtKey(province, district))
));

export function analyzeBatch(csv: string) {
  let records: string[][];
  try {
    records = parse(csv, { bom: true, skip_empty_lines: true, trim: true });
  } catch {
    throw new Error("No se pudo leer el CSV. Comprueba el formato y que todas las filas tengan las mismas columnas.");
  }
  const [header = [], ...rows] = records;
  const columns = new Map(header.map((name, index) => [name.normalize("NFC"), index]));
  const required = ["Provincia", "Distrito", ...PRODUCTS.map(({ name }) => name)];
  const missingColumn = required.find((name) => !columns.has(name));
  if (missingColumn) throw new Error(`No se encontró la columna «${missingColumn}». Usa el CSV del dashboard o la plantilla.`);
  if (columns.size !== header.length) throw new Error("El CSV contiene nombres de columna repetidos.");
  if (!rows.length) throw new Error("El archivo debe contener al menos una encuesta.");

  const territories = new Map<string, { province: string; district: string; total: number; critical: number }>();
  const deficits = new Map<string, number>();
  let critical = 0;
  rows.forEach((row, index) => {
    const value = (name: string) => row[columns.get(name)!].trim().normalize("NFC");
    const province = value("Provincia");
    const district = value("Distrito");
    const key = districtKey(province, district);
    if (!locations.has(key)) throw new Error(`Registro ${index + 1}: ${district || "el distrito"} no corresponde a la provincia indicada.`);

    const available = new Set<string>();
    for (const { id, name } of PRODUCTS) {
      const answer = value(name).toLocaleLowerCase("es");
      if (answer === "sí" || answer === "si") available.add(id);
      else if (answer !== "no") throw new Error(`Registro ${index + 1}: indica Sí o No en «${name}».`);
    }
    const result = evaluateAvailability(available);
    const territory = territories.get(key) ?? { province, district, total: 0, critical: 0 };
    territory.total += 1;
    if (!result.meetsMinimum) {
      critical += 1;
      territory.critical += 1;
      for (const { id } of result.missing) deficits.set(id, (deficits.get(id) ?? 0) + 1);
    }
    territories.set(key, territory);
  });

  const priorities = PRODUCTS.map(({ id, name }) => ({ id, name, count: deficits.get(id) ?? 0 }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"))
    .slice(0, 5);
  const districts = [...territories.values()].sort((a, b) => b.critical - a.critical || a.district.localeCompare(b.district, "es"));
  return { total: rows.length, critical, priorities, districts };
}
