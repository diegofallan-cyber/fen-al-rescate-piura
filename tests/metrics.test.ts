import assert from "node:assert/strict";
import test from "node:test";
import { districtKey } from "../data/piura";
import { surveysToCsv } from "../lib/csv";
import { dailyTotals, DEFAULT_FILTERS, filterSurveys, productDeficits, selectedDates, summary, surveyDates, territoryTotals, topDistricts } from "../lib/metrics";
import { generateSurveys, SURVEY_DATES, type Survey } from "../lib/surveys";

const rows = generateSurveys();

test("la simulación es reproducible y cubre 65 distritos en cada fecha", () => {
  assert.equal(rows.length, 800);
  assert.deepEqual(rows, generateSurveys());
  assert.equal(new Set(rows.map((row) => row.document)).size, 800);
  assert.equal(new Set(rows.map((row) => row.province)).size, 8);
  assert.deepEqual([...new Set(rows.map((row) => row.date))], SURVEY_DATES);
  for (const date of SURVEY_DATES) {
    assert.equal(new Set(rows.filter((row) => row.date === date)
      .map((row) => districtKey(row.province, row.district))).size, 65);
  }
  for (const row of rows) {
    assert.match(row.document, /^SIM-\d{6}$/);
    assert.equal(new Set(row.available).size, row.productCount);
    assert.equal(row.meetsMinimum, row.productCount >= 10);
  }
});

test("los filtros combinan fechas inclusivas, territorio, estado y producto faltante", () => {
  const filters = {
    ...DEFAULT_FILTERS, start: "2026-12-02", end: "2026-12-04", department: "Piura",
    province: "Morropón", district: "Morropón/Salitral", status: "critical" as const, product: "agua",
  };
  const expected = rows.filter((row) => row.date >= filters.start && row.date <= filters.end &&
    row.province === "Morropón" && row.district === "Salitral" && row.productCount < 10 && !row.available.includes("agua"));
  assert.ok(expected.length > 0);
  assert.deepEqual(filterSurveys(rows, filters), expected);
  assert.deepEqual(filterSurveys(rows, { ...filters, start: "2026-12-05" }), []);
});

test("las métricas concilian totales, déficit, riesgo y porcentajes", () => {
  const kpis = summary(rows, SURVEY_DATES);
  assert.equal(kpis.total, 800);
  assert.equal(kpis.dailyAverage, 160);
  assert.equal(kpis.districts, 65);
  assert.ok(kpis.criticalDistricts >= 30);
  assert.ok(kpis.criticalPercent > 50);
  const daily = dailyTotals(rows, SURVEY_DATES);
  assert.equal(daily.reduce((sum, day) => sum + day.critical, 0), kpis.critical);
  assert.equal(dailyTotals([], ["2026-12-01"])[0].total, 0);
  assert.deepEqual(selectedDates("2026-12-02", "2026-12-03"), SURVEY_DATES.slice(1, 3));
  const deficits = productDeficits(rows);
  assert.equal(deficits.length, 40);
  assert.equal(deficits.reduce((sum, item) => sum + item.missing, 0),
    rows.reduce((sum, row) => sum + 40 - row.productCount, 0));
  assert.ok(deficits.every((item, index) => index === 0 || deficits[index - 1].missing >= item.missing));
  const districts = territoryTotals(rows, "district");
  assert.equal(districts.filter((area) => area.criticalPercent >= 50).length, kpis.criticalDistricts);
  assert.ok(districts.every((area) => Math.abs(area.criticalPercent + area.suppliedPercent - 100) < 1e-9));
  const ranked = topDistricts(rows, SURVEY_DATES);
  assert.equal(ranked.length, 10);
  assert.ok(ranked.every((area) => area.daily.reduce((sum, day) => sum + day.total, 0) === area.total));
  assert.deepEqual(ranked.map((area) => area.key), districts.slice(0, 10).map((area) => area.key));
});

test("pueden quedar cero resultados o cero distritos urgentes", () => {
  assert.equal(summary([], []).mainProduct, null);
  assert.equal(summary([], SURVEY_DATES).criticalPercent, 0);
  assert.deepEqual(topDistricts(rows.filter((row) => row.meetsMinimum), SURVEY_DATES), []);
});

test("el CSV cita los campos y exporta únicamente las filas seleccionadas", () => {
  const sample: Survey = { ...rows[0], city: 'Ciudad "A", Piura' };
  const csv = surveysToCsv([sample]);
  assert.ok(csv.startsWith('\uFEFF"Fecha"'));
  assert.match(csv, /"Ciudad ""A"", Piura"/);
  assert.match(csv, new RegExp(sample.document));
  assert.ok(!csv.includes(rows[1].document));
  assert.equal(csv.trimEnd().split("\r\n").length, 2);
});

test("las encuestas de cada fuente se incluyen fuera de las fechas de simulación", () => {
  const manual: Survey = { ...rows[0], date: "2026-12-06", source: "formulario" };
  const imported: Survey = { ...rows[0], date: "2025-12-01", document: "01234567", source: "excel" };
  const complete = [...rows, manual, imported];
  const dates = surveyDates(complete);
  assert.deepEqual(dates, ["2025-12-01", ...SURVEY_DATES, "2026-12-06"]);
  const selected = selectedDates("2025-12-01", "2025-12-01", dates);
  const filtered = filterSurveys(complete, { ...DEFAULT_FILTERS, start: selected[0], end: selected[0] });
  assert.deepEqual(filtered, [imported]);
  assert.equal(dailyTotals(complete, dates)[0].label, "01/12/2025");
  assert.equal(summary(complete, dates).total, 802);
  assert.match(surveysToCsv(filtered), /"01234567".*"excel"/);
});
