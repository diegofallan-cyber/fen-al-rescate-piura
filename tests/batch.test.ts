import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBatch } from "../lib/batch";
import { surveysToCsv } from "../lib/csv";
import { generateSurveys } from "../lib/surveys";

test("evalúa una exportación completa y concilia los totales por distrito", () => {
  const rows = generateSurveys();
  const result = analyzeBatch(surveysToCsv(rows));
  assert.equal(result.total, 800);
  assert.equal(result.critical, rows.filter((row) => !row.meetsMinimum).length);
  assert.equal(result.districts.length, 65);
  assert.equal(result.districts.reduce((sum, district) => sum + district.critical, 0), result.critical);
  assert.ok(result.priorities.every(({ count }) => count <= result.critical));
  assert.equal(result.priorities.length, 5);
});

test("aplica el umbral a los productos declarados y valida datos inválidos", () => {
  const [sample] = generateSurveys();
  const data = surveysToCsv([{ ...sample, available: sample.available.slice(0, 9), meetsMinimum: true }]);
  assert.equal(analyzeBatch(data).critical, 1);
  assert.throws(() => analyzeBatch(data.replace('"No"', '"desconocido"')), /Registro 1/);
  assert.throws(() => analyzeBatch(data.replace('"Provincia"', '"Ciudad"')), /Provincia/);
  assert.throws(() => analyzeBatch(surveysToCsv([])), /al menos una encuesta/);
});
