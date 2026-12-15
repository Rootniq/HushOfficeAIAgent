import "server-only";
import { getSqlClient } from "./database.js";

export async function getCatalogueSnapshot() {
  try {
    const sql = getSqlClient();
    const products = await sql.query(`
      SELECT p.id, p.manufacturer, p.family, p.model_code, p.name, p.description, p.status,
        r.id AS revision_id, r.revision_code, r.approval_state, r.source_reference,
        r.created_at AS revision_created_at
      FROM products p
      LEFT JOIN LATERAL (
        SELECT id, revision_code, approval_state, source_reference, created_at
        FROM product_revisions pr WHERE pr.product_id=p.id
        ORDER BY pr.created_at DESC LIMIT 1
      ) r ON true
      WHERE p.manufacturer='Hushoffice'
      ORDER BY p.model_code
    `);
    const product = products.find((item) => item.model_code === "HUSHFREE-M") || null;
    if (!product?.revision_id) return { available: true, products, product: null, details: null };
    const revisionId = product.revision_id;
    const [dimensions, variants, components, materials, finishes, accessories, rules] = await Promise.all([
      sql.query("SELECT dimension_code, value_mm::float8 AS value_mm, source_reference FROM product_dimensions WHERE product_revision_id=$1 ORDER BY dimension_code", [revisionId]),
      sql.query("SELECT code, name, configuration, status FROM product_variants WHERE product_revision_id=$1 ORDER BY code", [revisionId]),
      sql.query("SELECT component_code, name, component_class, is_protected, dimensions FROM product_components WHERE product_revision_id=$1 ORDER BY component_code", [revisionId]),
      sql.query("SELECT id, code, name, category, properties, status FROM materials ORDER BY category, name"),
      sql.query("SELECT f.code, f.name, f.properties, f.status, m.code AS material_code, m.name AS material_name FROM finishes f LEFT JOIN materials m ON m.id=f.material_id ORDER BY m.category, f.name"),
      sql.query("SELECT product_revision_id, code, name, component_class, compatibility, source_reference, status FROM accessories WHERE product_revision_id=$1 ORDER BY code", [revisionId]),
      sql.query("SELECT rule_code, rule_version, predicate, severity, source_reference, active FROM compatibility_rules WHERE product_revision_id=$1 ORDER BY rule_code, rule_version", [revisionId])
    ]);
    return { available: true, products, product, details: { dimensions, variants, components, materials, finishes, accessories, rules } };
  } catch {
    return { available: false, products: [], product: null, details: null };
  }
}

export async function listCatalogueProducts() {
  const snapshot = await getCatalogueSnapshot();
  if (!snapshot.available) throw new Error("CATALOGUE_UNAVAILABLE");
  return snapshot.products;
}
