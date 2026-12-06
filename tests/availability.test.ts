import assert from "node:assert/strict";
import test from "node:test";
import { evaluateAvailability, PRODUCTS } from "../lib/products";

const ids = PRODUCTS.map(({ id }) => id);

test("distingue entre 9 productos y el mínimo de 10", () => {
  const critical = evaluateAvailability(new Set(ids.slice(0, 9)));
  assert.equal(critical.meetsMinimum, false);
  assert.equal(critical.shortfall, 1);
  assert.equal(critical.missing.length, 31);
  const supplied = evaluateAvailability(new Set(ids.slice(0, 10)));
  assert.equal(supplied.meetsMinimum, true);
  assert.equal(supplied.shortfall, 0);
  assert.deepEqual(supplied.missing.map(({ id }) => id), ids.slice(10));
});

test("admite cero productos y los 40 disponibles", () => {
  assert.equal(evaluateAvailability(new Set()).shortfall, 10);
  const complete = evaluateAvailability(new Set(ids));
  assert.equal(complete.availableCount, 40);
  assert.deepEqual(complete.missing, []);
});
