import test from "node:test";
import assert from "node:assert/strict";
import { validateCatalogueImport } from "./catalogue-validation.js";

const base = {
  product: { manufacturer: "Hushoffice", family: "Hushfree", model_code: "HUSHFREE-M", name: "Hushfree M" },
  revision: { revision_code: "PUBLIC-SOURCE-2026-12-13" },
  dimensions: [{ dimension_code: "WIDTH", value_mm: 2210 }]
};

test("accepts a source-backed catalogue import with required identity", () => {
  assert.deepEqual(validateCatalogueImport(base), { valid: true, errors: [] });
});

test("rejects missing product identity and revision", () => {
  const result = validateCatalogueImport({ product: {}, revision: {} });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((item) => item.includes("Producent")));
  assert.ok(result.errors.some((item) => item.includes("Kod rewizji")));
});

test("rejects invalid dimensions and finish references", () => {
  const result = validateCatalogueImport({ ...base, dimensions: [{ dimension_code: "WIDTH", value_mm: -1 }], finishes: [{ code: "BODY-1" }] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((item) => item.includes("Wymiar")));
  assert.ok(result.errors.some((item) => item.includes("Wykończenie")));
});

test("rejects malformed asset hashes and non-array collections", () => {
  const result = validateCatalogueImport({ ...base, assets: [{ original_filename: "model.glb", asset_type: "mesh", sha256: "bad" }], materials: {} });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((item) => item.includes("SHA-256")));
  assert.ok(result.errors.some((item) => item.includes("materials")));
});
