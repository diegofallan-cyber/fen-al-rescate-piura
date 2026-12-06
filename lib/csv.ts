import { PRODUCTS } from "./products";
import type { Survey } from "./surveys";

const cell = (value: string | number) => '"' + String(value).replaceAll('"', '""') + '"';

export function surveysToCsv(rows: readonly Survey[]) {
  const header = [
    "Fecha", "Departamento", "Provincia", "Ciudad de referencia", "Distrito",
    "Documento de identidad (simulado)", "DNI del encuestador (simulado)", "Productos que tiene", "Cumple mínimo",
    ...PRODUCTS.map(({ name }) => name),
  ];
  const values = rows.map((row) => [
    row.date, row.department, row.province, row.city, row.district, row.document, row.surveyorDni,
    row.productCount, row.meetsMinimum ? "Sí" : "No",
    ...PRODUCTS.map(({ id }) => row.available.includes(id) ? "Sí" : "No"),
  ]);
  return "\uFEFF" + [header, ...values].map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}
