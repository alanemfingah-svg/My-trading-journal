import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const mapping = read("docs/source-reconstruction/prompt-03/exports/source-to-sqlite-mapping.json");
const cardinality = read("docs/source-reconstruction/prompt-03/exports/relation-cardinality.json");
const formulas = read("docs/source-reconstruction/prompt-03/exports/formula-catalog.json");
const dependencies = read("docs/source-reconstruction/prompt-03/exports/formula-dependencies.json");
const functions = read("docs/source-reconstruction/prompt-03/exports/formula-function-inventory.json");
const properties = read("docs/source-reconstruction/prompt-03/exports/property-register.json");
const databases = read("docs/source-reconstruction/prompt-03/exports/database-inventory.json");
const views = read("docs/source-reconstruction/prompt-03/exports/view-catalog.json");
const automations = read("docs/source-reconstruction/prompt-03/exports/automation-catalog.json");
const templates = read("docs/source-reconstruction/prompt-03/exports/template-catalog.json");

const quote = (identifier) => `"${String(identifier).replaceAll('"', '""')}"`;
const sqlText = (value) => {
  if (value === null || value === undefined) return "NULL";
  return `'${String(value).replaceAll("'", "''")}'`;
};

const tableByCollection = new Map();
for (const table of mapping.tables) {
  if (table.sourceDatabaseId && table.sqliteTable) {
    tableByCollection.set(table.sourceDatabaseId, table);
  }
}

const relationProperties = cardinality.relationProperties;
const relationByKey = new Map(
  relationProperties.map((property) => [
    `${property.sourceCollectionId}|${property.sourcePropertyId}`,
    property,
  ]),
);
const propertyByKey = new Map(
  properties.properties.map((property) => [
    `${property.databaseId}|${property.propertyId}`,
    property,
  ]),
);

const junctions = [];
for (const table of mapping.tables) {
  for (const junction of table.junctions ?? []) {
    if (junction.createTable === true) junctions.push({ owner: table, junction });
  }
}

const lines = [];
const line = (value = "") => lines.push(value);
line("-- Canonical business schema. Generated from the Prompt 03-R exports.");
line("-- Financial numbers stay TEXT. Formula caches are nullable and are not calculated here.");
line("CREATE TABLE IF NOT EXISTS schema_migration_seal (");
line("  version TEXT PRIMARY KEY NOT NULL,");
line("  sha256 TEXT NOT NULL");
line(");");
line();

const physicalTables = [];
const columnReports = [];

function columnIncluded(table, column) {
  if (!column.sourcePropertyId) return { include: true, role: "system" };
  const key = `${table.sourceDatabaseId}|${column.sourcePropertyId}`;
  const relation = relationByKey.get(key);
  const registered = propertyByKey.get(key);
  if (column.stored === "cache_only" || column.stored === "computed") {
    return { include: true, role: "formula_cache" };
  }
  if (registered?.type === "button") return { include: false, role: "button_metadata" };
  if (registered?.type === "rollup") return { include: false, role: "rollup_metadata" };
  if (relation && relation.targetResolved === false) {
    return { include: false, role: "unresolved_relation" };
  }
  if (relation?.holdsForeignKey) return { include: true, role: "foreign_key" };
  if (relation) return { include: false, role: "relation_not_a_scalar" };
  return { include: true, role: registered?.type ?? column.sourceType ?? "value" };
}

for (const table of mapping.tables) {
  if (!table.sqliteTable || (table.roles ?? []).includes("structural_spacer")) continue;
  const definitions = [];
  const included = [];
  for (const column of table.columns ?? []) {
    const decision = columnIncluded(table, column);
    columnReports.push({
      table: table.sqliteTable,
      column: column.name,
      sourcePropertyId: column.sourcePropertyId ?? null,
      role: decision.role,
      included: decision.include,
    });
    if (!decision.include) continue;
    const parts = [quote(column.name)];
    const sqlType = column.sqlType === "INTEGER" ? "INTEGER" : "TEXT";
    parts.push(sqlType);
    if (column.primaryKey) parts.push("PRIMARY KEY");
    if (decision.role === "foreign_key") {
      const relation = relationByKey.get(`${table.sourceDatabaseId}|${column.sourcePropertyId}`);
      const target = tableByCollection.get(relation.targetCollectionId);
      if (!target?.sqliteTable) {
        throw new Error(`Missing target table for ${table.sqliteTable}.${column.name}`);
      }
      parts.push(`REFERENCES ${quote(target.sqliteTable)} (id) ON DELETE RESTRICT`);
    }
    const registered = propertyByKey.get(`${table.sourceDatabaseId}|${column.sourcePropertyId}`);
    const options = Array.isArray(column.options) && column.options.length > 0 ? column.options : registered?.options;
    const optionType = registered?.type ?? column.sourceType;
    if (Array.isArray(options) && options.length > 0 && (optionType === "select" || optionType === "status") && decision.role !== "foreign_key") {
      const allowed = options.map((option) => sqlText(option)).join(", ");
      parts.push(`CHECK (${quote(column.name)} IS NULL OR ${quote(column.name)} IN (${allowed}))`);
    }
    definitions.push(parts.join(" "));
    included.push(column);
  }
  line(`CREATE TABLE ${quote(table.sqliteTable)} (`);
  line(definitions.join(",\n"));
  line(");");
  if ((table.columns ?? []).some((column) => column.name === "source_page_id")) {
    line(
      `CREATE UNIQUE INDEX IF NOT EXISTS ${quote(`ux_${table.sqliteTable}_source_page`)} ON ${quote(table.sqliteTable)} (source_page_id);`,
    );
  }
  for (const column of included) {
    const decision = columnIncluded(table, column);
    if (decision.role === "foreign_key") {
      line(
        `CREATE INDEX IF NOT EXISTS ${quote(`ix_${table.sqliteTable}_${column.name}`)} ON ${quote(table.sqliteTable)} (${quote(column.name)});`,
      );
    }
  }
  if (table.sqliteTable === "trades") {
    for (const indexed of ["status", "created_time"]) {
      if (included.some((column) => column.name === indexed)) {
        line(`CREATE INDEX IF NOT EXISTS ${quote(`ix_trades_${indexed}`)} ON trades (${quote(indexed)});`);
      }
    }
  }
  line();
  physicalTables.push(table.sqliteTable);
}

line("CREATE TABLE decision_review (");
line("  id TEXT PRIMARY KEY NOT NULL,");
line("  trade_id TEXT REFERENCES trades (id) ON DELETE RESTRICT,");
line("  bias_alignment TEXT,");
line("  instrument_thesis TEXT,");
line("  market_sentiment TEXT,");
line("  sentiment_alignment TEXT,");
line("  momentum TEXT,");
line("  entry_quality TEXT,");
line("  stop_placement TEXT,");
line("  market_movement TEXT,");
line("  take_profit_logic TEXT,");
line("  plan_compliance TEXT,");
line("  emotional_response TEXT,");
line("  process_mistake TEXT,");
line("  lesson_learned TEXT,");
line("  corrective_action TEXT,");
line("  review_timing TEXT");
line(");");
line("CREATE INDEX IF NOT EXISTS ix_decision_review_trade ON decision_review (trade_id);");
line("CREATE TABLE schema_extension (");
line("  table_name TEXT PRIMARY KEY NOT NULL,");
line("  classification TEXT NOT NULL,");
line("  note TEXT NOT NULL");
line(");");
line(
  "INSERT INTO schema_extension (table_name, classification, note) VALUES ('decision_review', 'OWNER-REQUESTED EXTENSION', 'Decision review is independent of Net PnL, Outcome, and Actual RR. It is not a Notion collection.');",
);
line();

const junctionReports = [];
for (const { owner, junction } of junctions) {
  const relation = relationByKey.get(`${owner.sourceDatabaseId}|${junction.sourcePropertyId}`);
  const target = tableByCollection.get(junction.targetCollectionId);
  if (!relation || !target?.sqliteTable || !owner.sqliteTable) {
    throw new Error(`Junction ${junction.table} is missing a resolved endpoint`);
  }
  line(`CREATE TABLE ${quote(junction.table)} (`);
  line(`  source_id TEXT NOT NULL REFERENCES ${quote(owner.sqliteTable)} (id) ON DELETE RESTRICT,`);
  line(`  target_id TEXT NOT NULL REFERENCES ${quote(target.sqliteTable)} (id) ON DELETE RESTRICT,`);
  line("  position INTEGER NOT NULL,");
  line("  PRIMARY KEY (source_id, target_id)");
  line(");");
  line(`CREATE INDEX IF NOT EXISTS ${quote(`ix_${junction.table}_target`)} ON ${quote(junction.table)} (target_id);`);
  line();
  junctionReports.push({
    table: junction.table,
    relationshipId: junction.relationshipId,
    sourceTable: owner.sqliteTable,
    targetTable: target.sqliteTable,
    sourcePropertyId: junction.sourcePropertyId,
    unique: ["source_id", "target_id"],
    targetSideUnique: false,
  });
}

line("CREATE TABLE source_collection (");
line("  collection_id TEXT PRIMARY KEY NOT NULL,");
line("  name TEXT NOT NULL,");
line("  sqlite_table TEXT,");
line("  mapping_status TEXT NOT NULL,");
line("  mapping_version TEXT NOT NULL");
line(");");
line("CREATE TABLE source_property (");
line("  collection_id TEXT NOT NULL,");
line("  property_id TEXT NOT NULL,");
line("  name TEXT NOT NULL,");
line("  source_type TEXT NOT NULL,");
line("  sqlite_table TEXT,");
line("  sqlite_column TEXT,");
line("  mapping_kind TEXT NOT NULL,");
line("  mapping_version TEXT NOT NULL,");
line("  PRIMARY KEY (collection_id, property_id)");
line(");");
line("CREATE TABLE formula_definition (");
line("  collection_id TEXT NOT NULL,");
line("  property_id TEXT NOT NULL,");
line("  expression TEXT NOT NULL,");
line("  result_type TEXT,");
line("  resolution_status TEXT NOT NULL,");
line("  compatibility_status TEXT NOT NULL,");
line("  PRIMARY KEY (collection_id, property_id)");
line(");");
line("CREATE TABLE formula_dependency (");
line("  from_collection_id TEXT NOT NULL,");
line("  from_property_id TEXT NOT NULL,");
line("  to_collection_id TEXT NOT NULL,");
line("  to_property_id TEXT NOT NULL,");
line("  to_is_formula INTEGER NOT NULL,");
line("  scope TEXT NOT NULL,");
line("  status TEXT NOT NULL");
line(");");
line("CREATE INDEX IF NOT EXISTS ix_formula_dependency_from ON formula_dependency (from_collection_id, from_property_id);");
line("CREATE TABLE formula_function (");
line("  name TEXT PRIMARY KEY NOT NULL,");
line("  implementation_status TEXT NOT NULL");
line(");");
line("CREATE TABLE source_automation (");
line("  automation_id TEXT PRIMARY KEY NOT NULL,");
line("  name TEXT,");
line("  action_count INTEGER NOT NULL,");
line("  actions_json TEXT NOT NULL,");
line("  implemented INTEGER NOT NULL");
line(");");
line("CREATE TABLE source_view (");
line("  view_id TEXT PRIMARY KEY NOT NULL,");
line("  name TEXT,");
line("  view_type TEXT NOT NULL,");
line("  parent_id TEXT,");
line("  configuration_json TEXT NOT NULL");
line(");");
line("CREATE TABLE source_template (");
line("  template_page_id TEXT PRIMARY KEY NOT NULL,");
line("  collection_id TEXT NOT NULL,");
line("  title TEXT,");
line("  body_empty INTEGER NOT NULL,");
line("  inspection_status TEXT NOT NULL,");
line("  absent_property_ids TEXT NOT NULL");
line(");");
line("CREATE TABLE unresolved_relation (");
line("  collection_id TEXT NOT NULL,");
line("  property_id TEXT NOT NULL,");
line("  property_name TEXT NOT NULL,");
line("  target_collection_id TEXT,");
line("  reason TEXT NOT NULL,");
line("  PRIMARY KEY (collection_id, property_id)");
line(");");
line("CREATE TABLE source_rollup (");
line("  collection_id TEXT NOT NULL,");
line("  property_id TEXT NOT NULL,");
line("  name TEXT NOT NULL,");
line("  semantics TEXT NOT NULL,");
line("  PRIMARY KEY (collection_id, property_id)");
line(");");
line();

const mappingVersion = "prompt-05";
for (const collection of databases.collections) {
  const table = tableByCollection.get(collection.collectionId);
  const spacer = collection.name === "Empty_DB" || !table?.sqliteTable;
  line(
    `INSERT INTO source_collection (collection_id, name, sqlite_table, mapping_status, mapping_version) VALUES (${sqlText(collection.collectionId)}, ${sqlText(collection.name)}, ${spacer ? "NULL" : sqlText(table.sqliteTable)}, ${sqlText(spacer ? "structural_spacer" : "physical_table")}, ${sqlText(mappingVersion)});`,
  );
}

for (const property of properties.properties) {
  const key = `${property.databaseId}|${property.propertyId}`;
  const relation = relationByKey.get(key);
  const table = tableByCollection.get(property.databaseId);
  const column = (table?.columns ?? []).find((item) => item.sourcePropertyId === property.propertyId);
  let kind = "physical_column";
  let sqliteColumn = column?.name ?? null;
  if (property.type === "formula") kind = column?.stored === "cache_only" ? "formula_cache" : "formula_metadata";
  if (property.type === "button") kind = "button_metadata";
  if (property.type === "rollup") kind = "rollup_metadata";
  if (property.type === "file") kind = "file_metadata";
  if (relation?.targetResolved === false) {
    kind = "unresolved_relation";
    sqliteColumn = null;
  } else if (relation?.holdsForeignKey) kind = "foreign_key";
  else if (relation) {
    kind = "relation_not_a_scalar";
    sqliteColumn = null;
  }
  if (!table?.sqliteTable) sqliteColumn = null;
  line(
    `INSERT INTO source_property (collection_id, property_id, name, source_type, sqlite_table, sqlite_column, mapping_kind, mapping_version) VALUES (${[
      property.databaseId,
      property.propertyId,
      property.property,
      property.type,
      table?.sqliteTable ?? null,
      sqliteColumn,
      kind,
      mappingVersion,
    ]
      .map(sqlText)
      .join(", ")});`,
  );
}

for (const formula of formulas.formulas) {
  const unresolved = (formula.unresolvedTokens ?? []).length > 0 || formula.dependencyResolution === "unresolved";
  line(
    `INSERT INTO formula_definition (collection_id, property_id, expression, result_type, resolution_status, compatibility_status) VALUES (${[
      formula.databaseId,
      formula.propertyId,
      formula.expression,
      formula.resultType ?? null,
      unresolved || formula.propertyId === "~DIU" ? "unresolved" : "resolved_reference",
      "not_executed",
    ]
      .map(sqlText)
      .join(", ")});`,
  );
}

for (const edge of dependencies.edges) {
  line(
    `INSERT INTO formula_dependency (from_collection_id, from_property_id, to_collection_id, to_property_id, to_is_formula, scope, status) VALUES (${sqlText(edge.fromDatabaseId)}, ${sqlText(edge.fromPropertyId)}, ${sqlText(edge.toDatabaseId)}, ${sqlText(edge.toPropertyId)}, ${edge.toIsFormula ? 1 : 0}, ${sqlText(edge.scope)}, ${sqlText(edge.status)});`,
  );
}

for (const item of functions.functions) {
  line(
    `INSERT INTO formula_function (name, implementation_status) VALUES (${sqlText(item.name)}, ${sqlText(item.implementationStatus ?? "not_verified")});`,
  );
}

let actionCount = 0;
for (const automation of automations.automations) {
  const actions = automation.actions ?? [];
  actionCount += actions.length;
  line(
    `INSERT INTO source_automation (automation_id, name, action_count, actions_json, implemented) VALUES (${sqlText(automation.id)}, ${sqlText(automation.name ?? null)}, ${actions.length}, ${sqlText(JSON.stringify(actions.map((action, index) => ({ order: index, type: action.type ?? action.name ?? null }))))}, 0);`,
  );
}

for (const view of views.views) {
  line(
    `INSERT INTO source_view (view_id, name, view_type, parent_id, configuration_json) VALUES (${sqlText(view.id)}, ${sqlText(view.name ?? null)}, ${sqlText(view.type)}, ${sqlText(view.parentId ?? null)}, ${sqlText(
      JSON.stringify({
        filters: view.filters ?? null,
        groupBy: view.groupBy ?? null,
        chart: view.chart ?? null,
      }),
    )});`,
  );
}

for (const template of templates.templates) {
  line(
    `INSERT INTO source_template (template_page_id, collection_id, title, body_empty, inspection_status, absent_property_ids) VALUES (${sqlText(template.templatePageId)}, ${sqlText(template.databaseId)}, ${sqlText(template.title ?? null)}, ${template.bodyEmpty ? 1 : 0}, ${sqlText(template.inspectionStatus)}, ${sqlText(JSON.stringify(template.absentPropertyIds ?? []))});`,
  );
}

for (const property of relationProperties.filter((item) => item.targetResolved === false)) {
  line(
    `INSERT INTO unresolved_relation (collection_id, property_id, property_name, target_collection_id, reason) VALUES (${sqlText(property.sourceCollectionId)}, ${sqlText(property.sourcePropertyId)}, ${sqlText(property.sourcePropertyName)}, ${sqlText(property.targetCollectionId)}, 'Target collection has no schema. No table and no foreign key.');`,
  );
}

const rollup = properties.properties.find((property) => property.type === "rollup");
line(
  `INSERT INTO source_rollup (collection_id, property_id, name, semantics) VALUES (${sqlText(rollup.databaseId)}, ${sqlText(rollup.propertyId)}, ${sqlText(rollup.property)}, 'Task-Tags DataBase counts related task titles. Evaluation is deferred.');`,
);

const sql = `${lines.join("\n")}\n`;
mkdirSync("src/database/generated", { recursive: true });
writeFileSync(
  "src/database/generated/canonical-migration-sql.ts",
  `export const CANONICAL_MIGRATION_VERSION = "002_canonical_business";\nexport const CANONICAL_MIGRATION_SQL = ${JSON.stringify(sql)};\n`,
);

const editableNames = new Set([
  "Accounts",
  "Models",
  "Symbols",
  "Markets",
  "Market Sessions",
  "Time Frames",
  "Trading Order Types",
  "Types of Trades",
  "Entry Signal",
  "Confluences",
  "Setup Grade",
  "Key Levels",
  "Market Conditions",
  "Entry Performance",
  "SL Management",
  "TP Management",
  "Entry Rules",
  "Exit Rules",
  "News Impact",
]);

const configuration = [];
for (const table of mapping.tables) {
  if (!editableNames.has(table.sourceDatabase)) continue;
  const fields = [];
  for (const column of table.columns ?? []) {
    const decision = columnIncluded(table, column);
    if (!decision.include || decision.role === "formula_cache" || decision.role === "system") continue;
    if (["created_time", "last_edited_time", "auto_increment_id", "file_metadata"].includes(decision.role)) continue;
    const relation = relationByKey.get(`${table.sourceDatabaseId}|${column.sourcePropertyId}`);
    if (decision.role === "foreign_key") {
      const target = tableByCollection.get(relation.targetCollectionId);
      fields.push({
        column: column.name,
        label: column.displayName ?? column.name,
        kind: "relation",
        cardinality: "0..1",
        targetTable: target.sqliteTable,
        required: false,
      });
      continue;
    }
    const registered = propertyByKey.get(`${table.sourceDatabaseId}|${column.sourcePropertyId}`);
    const sourceType = registered?.type ?? column.sourceType ?? "text";
    if (sourceType === "file" || sourceType === "button" || sourceType === "formula" || sourceType === "rollup") continue;
    fields.push({
      column: column.name,
      label: column.displayName ?? column.name,
      kind: sourceType === "number" ? "decimal" : sourceType === "title" ? "title" : sourceType,
      options: column.options ?? registered?.options ?? null,
      required: false,
    });
  }
  for (const junction of table.junctions ?? []) {
    if (junction.createTable !== true) continue;
    const target = tableByCollection.get(junction.targetCollectionId);
    fields.push({
      column: junction.table,
      label: junction.displayName ?? junction.table,
      kind: "relation",
      cardinality: "0..N",
      junctionTable: junction.table,
      targetTable: target?.sqliteTable ?? null,
      required: false,
    });
  }
  configuration.push({
    table: table.sqliteTable,
    sourceName: table.sourceDatabase,
    collectionId: table.sourceDatabaseId,
    fields,
  });
}

writeFileSync(
  "src/database/generated/configuration-manifest.ts",
  `export const configurationManifest = ${JSON.stringify(configuration, null, 2)} as const;\n`,
);

const foreignKeys = cardinality.relationships.filter((item) => item.storage.createForeignKey).length;
const createdJunctions = junctions.length;
const summary = {
  schemaVersion: "prompt-05",
  physicalTables: physicalTables.length,
  junctionTables: createdJunctions,
  foreignKeys,
  unresolvedRelations: cardinality.relationProperties.filter((item) => item.targetResolved === false).length,
  relationProperties: cardinality.relationProperties.length,
  relationships: cardinality.relationships.length,
  formulas: formulas.formulas.length,
  formulaEdges: dependencies.edges.length,
  functions: functions.functions.length,
  automations: automations.automations.length,
  automationActions: actionCount,
  views: views.views.length,
  templates: templates.templates.length,
  collections: databases.collections.length,
  properties: properties.properties.length,
  rollups: 1,
  decisionReview: "OWNER-REQUESTED EXTENSION",
  sqlSha256: createHash("sha256").update(sql).digest("hex"),
};
mkdirSync("docs/implementation/prompt-05/exports", { recursive: true });
writeFileSync("docs/implementation/prompt-05/exports/business-schema.json", `${JSON.stringify({ ...summary, tables: physicalTables, junctions: junctionReports.map((item) => item.table) }, null, 2)}\n`);
writeFileSync("docs/implementation/prompt-05/exports/source-property-mapping.json", `${JSON.stringify({ schemaVersion: "prompt-05", columns: columnReports }, null, 2)}\n`);
writeFileSync("docs/implementation/prompt-05/exports/relation-implementation.json", `${JSON.stringify({ schemaVersion: "prompt-05", foreignKeys, junctions: junctionReports, unresolved: cardinality.relationProperties.filter((item) => item.targetResolved === false).map((item) => ({ collectionId: item.sourceCollectionId, propertyId: item.sourcePropertyId, name: item.sourcePropertyName, targetCollectionId: item.targetCollectionId })) }, null, 2)}\n`);
writeFileSync("docs/implementation/prompt-05/exports/migration-catalog.json", `${JSON.stringify({ schemaVersion: "prompt-05", migrations: [{ version: "001_foundation", createsBusinessTables: false }, { version: "002_canonical_business", sha256: summary.sqlSha256, createsBusinessTables: true }] }, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
