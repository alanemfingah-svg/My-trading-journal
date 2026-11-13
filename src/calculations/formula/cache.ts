import { AST_VERSION } from "./types";
import type { SqlConnection } from "../../database/types";

export async function readFormulaCache(
  connection: SqlConnection,
  key: { collectionId: string; recordId: string; propertyId: string; dependencyVersion: string },
): Promise<{ resultJson: string | null; status: string } | null> {
  const row = await connection.get<{ result_json: string | null; evaluation_status: string; dependency_version: string }>(
    `SELECT result_json, evaluation_status, dependency_version
     FROM formula_result_cache
     WHERE collection_id = ? AND record_id = ? AND property_id = ?`,
    [key.collectionId, key.recordId, key.propertyId],
  );
  if (!row || row.dependency_version !== key.dependencyVersion) return null;
  return { resultJson: row.result_json, status: row.evaluation_status };
}

export async function writeFormulaCache(
  connection: SqlConnection,
  key: { collectionId: string; recordId: string; propertyId: string; dependencyVersion: string; status: string; resultJson: string | null; errorCategory: string | null; evaluatedAt: string },
): Promise<void> {
  await connection.run(
    `INSERT INTO formula_result_cache (
      collection_id, record_id, property_id, formula_version, ast_version, result_json,
      dependency_version, evaluation_status, evaluated_at, error_category
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(collection_id, record_id, property_id) DO UPDATE SET
      formula_version = excluded.formula_version,
      ast_version = excluded.ast_version,
      result_json = excluded.result_json,
      dependency_version = excluded.dependency_version,
      evaluation_status = excluded.evaluation_status,
      evaluated_at = excluded.evaluated_at,
      error_category = excluded.error_category`,
    [key.collectionId, key.recordId, key.propertyId, "prompt-06", AST_VERSION, key.resultJson, key.dependencyVersion, key.status, key.evaluatedAt, key.errorCategory],
  );
}

export async function invalidateFormulaCache(connection: SqlConnection, formulas: readonly { collectionId: string; propertyId: string }[]): Promise<void> {
  for (const formula of formulas) {
    await connection.run("DELETE FROM formula_result_cache WHERE collection_id = ? AND property_id = ?", [formula.collectionId, formula.propertyId]);
  }
}

export function formulasAffectedBy(
  edges: readonly { fromCollectionId: string; fromPropertyId: string; toCollectionId: string; toPropertyId: string }[],
  collectionId: string,
  propertyId: string,
): { collectionId: string; propertyId: string }[] {
  const reverse = new Map<string, { collectionId: string; propertyId: string }[]>();
  for (const edge of edges) {
    const key = `${edge.toCollectionId}\u0000${edge.toPropertyId}`;
    const list = reverse.get(key) ?? [];
    list.push({ collectionId: edge.fromCollectionId, propertyId: edge.fromPropertyId });
    reverse.set(key, list);
  }
  const seen = new Set<string>();
  const pending = [{ collectionId, propertyId }];
  const affected: { collectionId: string; propertyId: string }[] = [];
  while (pending.length > 0) {
    const current = pending.pop();
    if (!current) break;
    for (const next of reverse.get(`${current.collectionId}\u0000${current.propertyId}`) ?? []) {
      const key = `${next.collectionId}\u0000${next.propertyId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      affected.push(next);
      pending.push(next);
    }
  }
  return affected;
}
