import assert from "node:assert/strict";
import test from "node:test";
import { generateSurveys } from "../lib/surveys";
import { surveysByProvince, validDni } from "../lib/surveyors";

test("el DNI conserva ceros iniciales y exige ocho dígitos", () => {
  assert.equal(validDni("00000001"), true);
  assert.equal(validDni("123456789"), false);
  assert.equal(validDni("1234567A"), false);
});

test("el historial suma las encuestas por provincia para cada encuestador", () => {
  const rows = generateSurveys();
  assert.equal(new Set(rows.map(({ surveyorDni }) => surveyorDni)).size, 8);
  assert.ok(rows.every(({ surveyorDni }) => validDni(surveyorDni)));
  const assigned = rows.filter(({ surveyorDni }) => surveyorDni === "00000001");
  assert.equal(assigned.length, 100);
  const totals = surveysByProvince([...assigned, { province: "Talara" }]);
  assert.equal(totals.reduce((sum, { count }) => sum + count, 0), 101);
  assert.equal(totals.find(({ province }) => province === "Talara")?.count,
    assigned.filter(({ province }) => province === "Talara").length + 1);
});
