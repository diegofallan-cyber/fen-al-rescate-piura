import { PRODUCTS } from "./products";
import type { Survey } from "./surveys";

const cell = (value: string | number) => '"' + String(value).replaceAll('"', '""') + '"';

export function surveysToCsv(rows: readonly Survey[]) {
  const header = [
    "Fecha", "Departamento", "Provincia", "Ciudad de referencia", "Distrito",
    "Documento de identidad", "DNI del encuestador", "Productos que tiene", "Cumple mínimo", "Fuente",
    ...PRODUCTS.map(({ name }) => name),
  ];
  const values = rows.map((row) => [
    row.date, row.department, row.province, row.city, row.district, row.document, row.surveyorDni,
    row.productCount, row.meetsMinimum ? "Sí" : "No", row.source,
    ...PRODUCTS.map(({ id }) => row.available.includes(id) ? "Sí" : "No"),
  ]);
  return "\uFEFF" + [header, ...values].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
