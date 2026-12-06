import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { readSheet } from "read-excel-file/node";
import { analyzeBatch, BATCH_HEADERS } from "../lib/batch";
import { PRODUCTS } from "../lib/products";
import { generateSurveys } from "../lib/surveys";

test("la plantilla Excel tiene las 43 columnas correctas y empieza con el DNI", async () => {
  const template = await readFile(new URL("../public/plantilla-abastecimiento-piura.xlsx", import.meta.url));
  assert.deepEqual(await readSheet(template, 1), [BATCH_HEADERS]);
  assert.equal(BATCH_HEADERS.length, 43);
  assert.equal(BATCH_HEADERS[0], "dni entrevista");
});

test("evalúa una hoja completa y concilia los totales por distrito", () => {
  const rows = generateSurveys();
  const entries = rows.map((row, index) => [
    String(index + 1).padStart(8, "0"),
    row.province,
    row.district,
    ...PRODUCTS.map(({ id }) => row.available.includes(id) ? "Sí" : "No"),
  ]);
  const result = analyzeBatch([BATCH_HEADERS, ...entries]);
  assert.equal(result.total, 800);
  assert.equal(result.critical, rows.filter((row) => !row.meetsMinimum).length);
  assert.equal(result.districts.length, 65);
  assert.equal(result.districts.reduce((sum, district) => sum + district.critical, 0), result.critical);
  assert.ok(result.priorities.every(({ count }) => count <= result.critical));
  assert.equal(result.priorities.length, 5);
});

test("admite el DNI como texto o número de ocho dígitos y señala la fila inválida", () => {
  const responses = PRODUCTS.map((_, index) => index < 9 ? "Sí" : "No");
  const location = ["Talara", "Máncora"];
  assert.equal(analyzeBatch([BATCH_HEADERS, ["01234567", ...location, ...responses]]).critical, 1);
  assert.equal(analyzeBatch([BATCH_HEADERS, [12345678, ...location, ...responses]]).total, 1);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, [], ["1234567", ...location, ...responses]]), /Fila 3.*dni entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["", ...location, ...responses]]), /Fila 2.*dni entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["01234567", ...location, "desconocido", ...responses.slice(1)]]), /Fila 2.*Arroz/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS.slice(1)]), /dni entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS]), /al menos una encuesta/);
});
