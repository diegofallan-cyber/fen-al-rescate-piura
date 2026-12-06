import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { readSheet } from "read-excel-file/node";
import { analyzeBatch, BATCH_HEADERS } from "../lib/batch";
import { PRODUCTS } from "../lib/products";
import { generateSurveys } from "../lib/surveys";

test("la plantilla Excel empieza con el día y el DNI de la entrevista", async () => {
  const template = await readFile(new URL("../public/plantilla-abastecimiento-piura.xlsx", import.meta.url));
  assert.deepEqual(await readSheet(template, 1), [BATCH_HEADERS]);
  assert.equal(BATCH_HEADERS.length, 44);
  assert.deepEqual(BATCH_HEADERS.slice(0, 2), ["dia entrevista", "dni entrevista"]);
});

test("evalúa una hoja completa y concilia los totales por distrito", () => {
  const rows = generateSurveys();
  const entries = rows.map((row, index) => [
    row.date,
    String(index + 1).padStart(8, "0"),
    row.province,
    row.district,
    ...PRODUCTS.map(({ id }) => row.available.includes(id) ? "Sí" : "No"),
  ]);
  const result = analyzeBatch([BATCH_HEADERS, ...entries]);
  assert.equal(result.total, 800);
  assert.equal(result.firstDate, "2026-12-01");
  assert.equal(result.lastDate, "2026-12-05");
  assert.equal(result.critical, rows.filter((row) => !row.meetsMinimum).length);
  assert.equal(result.districts.length, 65);
  assert.equal(result.districts.reduce((sum, district) => sum + district.critical, 0), result.critical);
  assert.ok(result.priorities.every(({ count }) => count <= result.critical));
  assert.equal(result.priorities.length, 5);
});

test("admite fechas de Excel y de texto, y señala la fila inválida", () => {
  const responses = PRODUCTS.map((_, index) => index < 9 ? "Sí" : "No");
  const location = ["Talara", "Máncora"];
  assert.equal(analyzeBatch([BATCH_HEADERS, ["5/12/2026", "01234567", ...location, ...responses]]).firstDate, "2026-12-05");
  assert.equal(analyzeBatch([BATCH_HEADERS, [new Date("2026-12-04"), 12345678, ...location, ...responses]]).firstDate, "2026-12-04");
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["31/02/2026", "01234567", ...location, ...responses]]), /Fila 2.*dia entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["", "01234567", ...location, ...responses]]), /Fila 2.*dia entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, [], ["2026-12-05", "1234567", ...location, ...responses]]), /Fila 3.*dni entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["2026-12-05", "", ...location, ...responses]]), /Fila 2.*dni entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS, ["2026-12-05", "01234567", ...location, "desconocido", ...responses.slice(1)]]), /Fila 2.*Arroz/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS.slice(1)]), /dia entrevista/);
  assert.throws(() => analyzeBatch([BATCH_HEADERS]), /al menos una encuesta/);
});
