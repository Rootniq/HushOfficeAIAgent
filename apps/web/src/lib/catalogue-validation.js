const SHA256 = /^[a-f0-9]{64}$/i;
const allowedArrays = ["dimensions", "variants", "components", "materials", "finishes", "accessories", "rules", "assets"];

export function validateCatalogueImport(payload) {
  const errors = [];
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { valid: false, errors: ["Payload musi być obiektem JSON."] };
  if (new TextEncoder().encode(JSON.stringify(payload)).length > 1024 * 1024) errors.push("Payload przekracza limit 1 MiB.");
  for (const [path, label] of [["product.manufacturer", "Producent"], ["product.family", "Rodzina"], ["product.model_code", "Kod modelu"], ["product.name", "Nazwa produktu"], ["revision.revision_code", "Kod rewizji"]]) {
    const value = path.split(".").reduce((current, key) => current?.[key], payload);
    if (typeof value !== "string" || !value.trim()) errors.push(`Brak wymaganego pola: ${label}.`);
  }
  for (const key of allowedArrays) if (payload[key] !== undefined && !Array.isArray(payload[key])) errors.push(`Pole ${key} musi być tablicą.`);
  for (const [index, item] of (Array.isArray(payload.dimensions) ? payload.dimensions : []).entries()) {
    if (!item?.dimension_code || !Number.isFinite(Number(item.value_mm)) || Number(item.value_mm) <= 0) errors.push(`Wymiar ${index + 1}: wymagany kod i dodatnia wartość mm.`);
  }
  for (const [index, item] of (Array.isArray(payload.finishes) ? payload.finishes : []).entries()) {
    if (!item?.code || !item?.material_code || !item?.name) errors.push(`Wykończenie ${index + 1}: wymagany kod, materiał i nazwa.`);
  }
  for (const [index, item] of (Array.isArray(payload.assets) ? payload.assets : []).entries()) {
    if (!item?.original_filename || !item?.asset_type) errors.push(`Asset ${index + 1}: wymagany plik i typ.`);
    if (item?.sha256 && !SHA256.test(item.sha256)) errors.push(`Asset ${index + 1}: nieprawidłowy SHA-256.`);
  }
  return { valid: errors.length === 0, errors };
}
