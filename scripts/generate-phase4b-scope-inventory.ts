import { createHash } from 'node:crypto';
import {
  existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync,
} from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { INITIAL_VAULT_STATE } from '../src/domain/vault/initialData.ts';
import type { VaultState } from '../src/domain/vault/types.ts';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary.ts';
import { CANONICAL_PRODUCT_CATEGORY_IDS } from '../src/domain/productTaxonomy.ts';
import { MASTER_INGREDIENT_IDENTITY_COVERAGE } from '../src/data/masterIngredientIdentityCoverage.ts';
import { MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE } from '../src/data/masterIngredientSupplierEvidenceGate.ts';
import { MASTER_INGREDIENT_APPLICABILITY_SCREEN } from '../src/data/masterIngredientApplicabilityScreen.ts';
import { MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE } from '../src/data/masterIngredientDocumentEvidenceBatches.ts';
import { INGREDIENT_CATEGORY_REVIEW_MATRIX } from '../src/data/ingredientApplicabilityReviewMatrix.ts';

export interface Phase4BScopeItem {
  id: string;
  domain: string;
  sourceRef: string;
  sourceSha256: string;
  required: true;
  disposition: 'PINNED_REPOSITORY_BYTES';
  metadata?: Record<string, string | null>;
}

export interface Phase4BDomainSummary {
  recordCount: number;
  itemizedRecordCount: number;
  statusCounts: Record<string, number>;
  note: string;
}

export interface Phase4BScopeReferenceNote {
  domain: string;
  reference: string;
  disposition: string;
}

export interface Phase4BScopeInventory {
  schemaVersion: 1;
  status: 'PARTIAL_SCOPE_INVENTORY';
  scope: 'NOT_YET_PHASE_4B_COMPLETE';
  generatedAt: string;
  sourceCommit: string | null;
  items: Phase4BScopeItem[];
  unresolvedReferences: Array<{ domain: string; reference: string; reason: string }>;
  nonBlockingReferences: Phase4BScopeReferenceNote[];
  domainCounts: Record<string, number>;
  domainSummaries: Record<string, Phase4BDomainSummary>;
  limitations: string[];
}

const CANONICAL_REGISTRY = 'src/domain/vault/initialData.ts';
const GATE_FILES = [
  'src/domain/vault/types.ts',
  'src/domain/vault/schemaDefaults.ts',
  'src/utils/vault/phase4bAIReview.ts',
  'src/utils/vault/vaultLogic.ts',
  'src/utils/vault/evidenceVaultIntegrityValidator.ts',
  'src/services/phase4bAutonomyEngine.ts',
  'src/services/phase4bAutonomyEngine.test.ts',
  'src/services/phase4bEvidenceSnapshot.ts',
  'src/services/phase4bEvidenceSnapshot.test.ts',
  'src/utils/__tests__/vaultLogic.regression.test.ts',
  'scripts/generate-phase4b-scope-inventory.ts',
  'scripts/test-phase4b-scope-inventory.ts',
  'scripts/validate-phase4b-ai-review-artifacts.ts',
  'scripts/test-phase4b-ai-review-artifacts.ts',
  'scripts/test_validate_phase4b_ai_execution_receipts.py',
  'scripts/validate_phase4b_ai_execution_receipts.py',
  'docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md',
  'docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md',
  '.github/workflows/current-release-quality-gates.yml',
] as const;

const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

function parseCsvRow(line: string): string[] {
  const values: string[] = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') { value += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === ',' && !quoted) {
      values.push(value); value = '';
    } else value += char;
  }
  values.push(value);
  return values;
}

function safeRelativePath(root: string, value: string): string | null {
  if (!value || value !== value.trim() || value.includes('\\') || value.startsWith('/')) return null;
  if (/^[A-Za-z]:/.test(value)) return null;
  const segments = value.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) return null;
  const absolute = resolve(root, value);
  const rel = relative(root, absolute);
  if (!rel || rel.startsWith('..') || rel.split(sep).includes('..')) return null;
  return absolute;
}

function addFile(
  root: string,
  path: string,
  domain: string,
  id: string,
  items: Phase4BScopeItem[],
  unresolved: Phase4BScopeInventory['unresolvedReferences'],
  metadata?: Record<string, string | null>,
): void {
  const absolute = safeRelativePath(root, path);
  if (!absolute) {
    unresolved.push({ domain, reference: path, reason: 'UNSAFE_OR_AMBIGUOUS_REPOSITORY_PATH' });
    return;
  }
  try {
    const rel = relative(root, absolute).split(sep).join('/');
    let cursor = root;
    for (const segment of rel.split('/')) {
      cursor = resolve(cursor, segment);
      if (lstatSync(cursor).isSymbolicLink()) {
        unresolved.push({ domain, reference: path, reason: 'SYMLINK_NOT_ALLOWED' });
        return;
      }
    }
    if (!lstatSync(absolute).isFile()) {
      unresolved.push({ domain, reference: path, reason: 'REFERENCE_IS_NOT_A_REGULAR_FILE' });
      return;
    }
    items.push({
      id,
      domain,
      sourceRef: rel,
      sourceSha256: sha256(readFileSync(absolute)),
      required: true,
      disposition: 'PINNED_REPOSITORY_BYTES',
      ...(metadata ? { metadata } : {}),
    });
  } catch {
    unresolved.push({ domain, reference: path, reason: existsSync(absolute) ? 'SOURCE_FILE_MISSING_OR_UNREADABLE' : 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE' });
  }
}

function walkFiles(root: string, directory: string, skipPath: string | null, onFile: (path: string) => void,
  unresolved: Phase4BScopeInventory['unresolvedReferences'], domain: string): void {
  const absolute = resolve(root, directory);
  let directoryStat;
  try {
    directoryStat = lstatSync(absolute);
  } catch {
    unresolved.push({ domain, reference: directory, reason: 'SCOPE_DIRECTORY_MISSING_OR_UNREADABLE' });
    return;
  }
  if (directoryStat.isSymbolicLink()) {
    unresolved.push({ domain, reference: directory, reason: 'SYMLINK_NOT_ALLOWED' });
    return;
  }
  if (!directoryStat.isDirectory()) {
    unresolved.push({ domain, reference: directory, reason: 'SCOPE_PATH_NOT_A_DIRECTORY' });
    return;
  }
  for (const entry of readdirSync(absolute, { withFileTypes: true })) {
    const child = resolve(absolute, entry.name);
    const rel = relative(root, child).split(sep).join('/');
    if (skipPath && rel === skipPath) continue;
    if (entry.isSymbolicLink()) {
      unresolved.push({ domain, reference: rel, reason: 'SYMLINK_NOT_ALLOWED' });
    } else if (entry.isDirectory()) {
      walkFiles(root, rel, skipPath, onFile, unresolved, domain);
    } else if (entry.isFile()) {
      onFile(rel);
    }
  }
}

function addReferencedPaths(
  root: string,
  raw: string | undefined,
  domain: string,
  idPrefix: string,
  items: Phase4BScopeItem[],
  unresolved: Phase4BScopeInventory['unresolvedReferences'],
): void {
  if (!raw) return;
  const matches = raw.match(/(?:^|[;\s])((?:evidence_vault|src|scripts|reports|docs|\.github)\/[A-Za-z0-9._/-]+)/g) ?? [];
  const refs = [...new Set(matches.map(value => value.trim().replace(/^;/, '').replace(/\/$/, '')))];
  if (refs.length === 0) {
    unresolved.push({ domain, reference: raw, reason: raw.startsWith('https://') || raw.startsWith('http://')
      ? 'EXTERNAL_URL_REQUIRES_SOURCE_AND_LICENSE_DISPOSITION'
      : 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING' });
    return;
  }
  for (const [index, ref] of refs.entries()) {
    const absolute = safeRelativePath(root, ref);
    if (!absolute) {
      unresolved.push({ domain, reference: ref, reason: 'UNSAFE_OR_AMBIGUOUS_REPOSITORY_PATH' });
    } else {
      try {
        if (lstatSync(absolute).isDirectory()) {
          walkFiles(root, ref, null, file => addFile(root, file, domain, `${idPrefix}:FILE:${file}`, items, unresolved), unresolved, domain);
        } else {
          addFile(root, ref, domain, `${idPrefix}:${index + 1}`, items, unresolved);
        }
      } catch {
        unresolved.push({ domain, reference: ref, reason: existsSync(absolute) ? 'SOURCE_FILE_MISSING_OR_UNREADABLE' : 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE' });
      }
    }
  }
}

export function buildPhase4BScopeInventory(
  rootDirectory: string,
  state: VaultState,
  options: { generatedAt?: string; sourceCommit?: string | null; outputPath?: string } = {},
): Phase4BScopeInventory {
  const root = realpathSync(rootDirectory);
  const items: Phase4BScopeItem[] = [];
  const unresolvedReferences: Phase4BScopeInventory['unresolvedReferences'] = [];
  const addRegistry = (domain: string, id: string) =>
    addFile(root, CANONICAL_REGISTRY, domain, id, items, unresolvedReferences);

  addFile(root, 'src/domain/vault/schemaDefaults.ts', 'canonical_reconciliation_register', 'REGISTRY:SCHEMA_DEFAULTS',
    items, unresolvedReferences);
  addRegistry('vault_state_metadata', `VAULT_STATE_VERSION:${state.version}`);
  if (state.exportedAt) addRegistry('vault_state_metadata', `VAULT_EXPORTED_AT:${state.exportedAt}`);

  for (const record of state.evidence) {
    addRegistry('canonical_evidence_register', `EVIDENCE:${record.id}`);
    addReferencedPaths(root, record.licenseEvidenceReference ?? undefined, 'source_rights_provenance',
      `EVIDENCE_LICENSE:${record.id}`, items, unresolvedReferences);
    addReferencedPaths(root, record.sourcePublicationRef, 'evidence_source_references',
      `EVIDENCE_SOURCE:${record.id}`, items, unresolvedReferences);
  }
  // Record-level ingredient identity, category, applicability and supplier-evidence scope.
  // Each item points to the exact canonical file bytes and carries its row key/status.
  for (const ingredient of UNIVERSAL_INGREDIENTS) {
    addFile(root, 'src/data/universalIngredientLibrary.ts', 'canonical_ingredient_identity_and_catalog',
      `INGREDIENT:${ingredient.id}`, items, unresolvedReferences, {
        name: String(ingredient.name ?? ''),
        casNumber: ingredient.casNumber == null ? null : String(ingredient.casNumber),
        inciName: String(ingredient.inciName ?? ''),
        catalogClass: String(ingredient.category ?? ''),
      });
  }
  for (const categoryId of CANONICAL_PRODUCT_CATEGORY_IDS) {
    addFile(root, 'src/domain/productTaxonomy.ts', 'canonical_finished_product_categories',
      `PRODUCT_CATEGORY:${categoryId}`, items, unresolvedReferences, { categoryId: String(categoryId) });
  }
  for (const row of MASTER_INGREDIENT_IDENTITY_COVERAGE) {
    addFile(root, 'src/data/masterIngredientIdentityCoverage.ts', 'ingredient_identity_crosswalk',
      `IDENTITY_CROSSWALK:${row.ingredientId}`, items, unresolvedReferences, {
        ingredientId: row.ingredientId,
        status: row.identityCoverageStatus,
        gradeSpecificEvidenceStatus: row.gradeSpecificEvidenceStatus,
      });
  }
  for (const row of MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE) {
    addFile(root, 'src/data/masterIngredientSupplierEvidenceGate.ts', 'supplier_grade_and_lot_evidence_gate',
      `SUPPLIER_EVIDENCE:${row.ingredientId}`, items, unresolvedReferences, {
        ingredientId: row.ingredientId,
        supplierTdsState: row.supplierTdsState,
        supplierSdsState: row.supplierSdsState,
        lotCoAState: row.lotCoAState,
        formulaApplicabilityState: row.formulaApplicabilityState,
        releaseDecision: row.releaseDecision,
      });
  }
  const applicabilityScreenCounts = MASTER_INGREDIENT_APPLICABILITY_SCREEN.reduce<Record<string, number>>(
    (counts, row) => {
      counts[row.preliminaryDisposition] = (counts[row.preliminaryDisposition] ?? 0) + 1;
      counts[`FINAL_APPROVAL:${row.finalApplicability}`] =
        (counts[`FINAL_APPROVAL:${row.finalApplicability}`] ?? 0) + 1;
      return counts;
    },
    {},
  );
  // The 430 × 13 screen is deterministically generated from the pinned ingredient,
  // category and routing registries. Pin its implementation once and retain a
  // status summary; do not create 5,590 duplicate checklist items for one file hash.
  addFile(root, 'src/data/masterIngredientApplicabilityScreen.ts', 'ingredient_category_applicability_screen',
    'REGISTRY:MASTER_INGREDIENT_APPLICABILITY_SCREEN', items, unresolvedReferences, {
      recordCount: String(MASTER_INGREDIENT_APPLICABILITY_SCREEN.length),
      finalApprovalCount: String(MASTER_INGREDIENT_APPLICABILITY_SCREEN.filter(row => row.finalApplicability !== 'NOT_APPROVED').length),
      preliminaryDispositionCounts: JSON.stringify(Object.fromEntries(
        Object.entries(applicabilityScreenCounts).filter(([key]) => !key.startsWith('FINAL_APPROVAL:')),
      )),
    });
  const domainSummaries: Record<string, Phase4BDomainSummary> = {
    ingredient_category_applicability_screen: {
      recordCount: MASTER_INGREDIENT_APPLICABILITY_SCREEN.length,
      itemizedRecordCount: 0,
      statusCounts: applicabilityScreenCounts,
      note: 'Deterministic 430 × 13 preliminary screen. Its implementation and input registries are pinned once; all generated pairs remain NOT_APPROVED, so individual derived rows are not separate AI-review files.',
    },
  };

  const evidenceReviewCounts = INGREDIENT_CATEGORY_REVIEW_MATRIX.reduce<Record<string, number>>(
    (counts, row) => {
      counts[row.decision] = (counts[row.decision] ?? 0) + 1;
      return counts;
    },
    {},
  );
  const evidenceReviewedRows = INGREDIENT_CATEGORY_REVIEW_MATRIX.filter(row => row.decision !== 'NOT_REVIEWED');
  // Keep each explicitly evidence-reviewed ingredient/category pair as an item.
  // The remaining NOT_REVIEWED pairs are represented in statusCounts, not duplicated
  // as thousands of identical pins to the same generated matrix module.
  addFile(root, 'src/data/ingredientApplicabilityReviewMatrix.ts', 'ingredient_category_evidence_review_matrix',
    'REGISTRY:INGREDIENT_CATEGORY_REVIEW_MATRIX', items, unresolvedReferences, {
      recordCount: String(INGREDIENT_CATEGORY_REVIEW_MATRIX.length),
      itemizedEvidenceReviewedCount: String(evidenceReviewedRows.length),
      notReviewedCount: String(evidenceReviewCounts.NOT_REVIEWED ?? 0),
      decisionCounts: JSON.stringify(evidenceReviewCounts),
    });
  for (const [index, row] of evidenceReviewedRows.entries()) {
    addFile(root, 'src/data/ingredientApplicabilityReviewMatrix.ts', 'ingredient_category_evidence_review_matrix',
      `APPLICABILITY_REVIEW:${row.ingredientId}:${row.productCategoryId}:${index + 1}`, items, unresolvedReferences, {
        ingredientId: row.ingredientId,
        productCategory: row.productCategoryId,
        decision: row.decision,
      });
  }
  domainSummaries.ingredient_category_evidence_review_matrix = {
    recordCount: INGREDIENT_CATEGORY_REVIEW_MATRIX.length,
    itemizedRecordCount: evidenceReviewedRows.length,
    statusCounts: evidenceReviewCounts,
    note: 'All explicit evidence-reviewed pairs remain individually itemized. NOT_REVIEWED pairs are retained as a count and remain unapproved; they are not duplicated as separate pins to the same generated module.',
  };
  for (const row of MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE) {
    addFile(root, 'src/data/masterIngredientDocumentEvidenceBatches.ts', 'ingredient_document_evidence_queue',
      `DOCUMENT_QUEUE:${row.ingredientId}`, items, unresolvedReferences, {
        ingredientId: row.ingredientId,
        sequence: String(row.sequence),
        batch: String(row.batchNumber ?? ''),
      });
  }

  // Pin every source-register row separately. This is a source/rights register,
  // not proof that each external source is archived or licensed for commercial reuse.
  const sourceRegisterPath = 'evidence_vault/datasets/source-register.csv';
  try {
    const sourceBytes = readFileSync(resolve(root, sourceRegisterPath));
    const sourceLines = sourceBytes.toString('utf8').split(/\r?\n/).filter(Boolean);
    const headers = parseCsvRow(sourceLines[0] ?? '');
    for (const line of sourceLines.slice(1)) {
      const values = parseCsvRow(line);
      const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? '']));
      const sourceId = String(row.source_id ?? '').trim();
      if (!sourceId) {
        unresolvedReferences.push({ domain: 'source_rights_and_archive_register', reference: line, reason: 'SOURCE_REGISTER_ROW_MISSING_STABLE_ID' });
        continue;
      }
      addFile(root, sourceRegisterPath, 'source_rights_and_archive_register',
        `SOURCE_REGISTER:${sourceId}`, items, unresolvedReferences, {
          sourceId,
          source: String(row.source ?? ''),
          licenseStatus: String(row.license_status ?? ''),
          archiveHashStatus: String(row.sha256_or_md5 ?? ''),
          applicability: String(row.applicability ?? ''),
          status: String(row.status ?? ''),
          nextAction: String(row.next_action ?? ''),
        });
      const license = String(row.license_status ?? '').toUpperCase();
      const archive = String(row.status ?? '').toUpperCase();
      if (/REVIEW_PENDING|RESTRICTED|PROPRIETARY|COPYRIGHT|RIGHTS_FIELD_BLANK|UNKNOWN/.test(license)) {
        unresolvedReferences.push({ domain: 'source_rights_and_archive_register', reference: sourceId, reason: `RIGHTS_DISPOSITION_REQUIRES_REVIEW:${license}` });
      }
      if (/NOT_ARCHIVED|NOT_MIRRORED|NOT_INGESTED|NOT_DOWNLOADED|NO_REPO_HASH|REQUEST_ONLY|ACCESS_BLOCKED/.test(archive)) {
        unresolvedReferences.push({ domain: 'source_rights_and_archive_register', reference: sourceId, reason: `SOURCE_ARCHIVE_OR_ACCESS_GAP:${archive}` });
      }
    }
  } catch {
    unresolvedReferences.push({ domain: 'source_rights_and_archive_register', reference: sourceRegisterPath, reason: 'SOURCE_REGISTER_MISSING_OR_UNREADABLE' });
  }

  for (const record of state.datasets) {
    addRegistry('canonical_dataset_register', `DATASET:${record.id}`);
    addReferencedPaths(root, record.localFileReference, 'dataset_raw_and_derived_files',
      `DATASET_FILES:${record.id}`, items, unresolvedReferences);
  }
  for (const record of state.engines) {
    addRegistry('canonical_scientific_engine_register', `ENGINE:${record.id}`);
    addReferencedPaths(root, record.sourceFile, 'scientific_engine_implementation',
      `ENGINE_SOURCE:${record.id}`, items, unresolvedReferences);
    for (const [index, dependency] of record.dependencies.entries()) {
      const referencedEngine = state.engines.find(engine => engine.id === dependency);
      if (referencedEngine) {
        addRegistry('canonical_scientific_engine_register',
          `ENGINE_DEPENDENCY_TARGET:${record.id}:${index + 1}:${referencedEngine.id}`);
      }
      addReferencedPaths(root, referencedEngine?.sourceFile ?? dependency, 'scientific_engine_dependencies',
        `ENGINE_DEPENDENCY:${record.id}:${index + 1}`, items, unresolvedReferences);
    }
  }
  for (const record of state.audits) {
    addRegistry('canonical_audit_register', `AUDIT:${record.id}`);
    addReferencedPaths(root, record.reportPathOrRef, 'audit_reports_and_addenda',
      `AUDIT_REPORT:${record.id}`, items, unresolvedReferences);
    for (const [index, path] of [...record.filesInspected, ...record.filesChanged].entries()) {
      addReferencedPaths(root, path, 'audit_inspected_or_changed_files',
        `AUDIT_FILE:${record.id}:${index + 1}`, items, unresolvedReferences);
    }
  }

  for (const record of state.inventoryMetrics) {
    addRegistry('historical_and_current_inventory_metrics', `INVENTORY_METRIC:${record.id}`);
    addReferencedPaths(root, record.sourceReference, 'inventory_metric_source_references',
      `INVENTORY_METRIC_SOURCE:${record.id}`, items, unresolvedReferences);
  }
  for (const record of state.historicalReconciliations) {
    addRegistry('historical_count_reconciliation_register', `HISTORICAL_RECONCILIATION:${record.id}`);
    addReferencedPaths(root, record.sourceReference, 'historical_reconciliation_source_references',
      `HISTORICAL_SOURCE:${record.id}`, items, unresolvedReferences);
  }
  for (const record of state.daviesActivityModels) {
    addRegistry('davies_activity_model_register', `DAVIES_MODEL:${record.id}`);
    addReferencedPaths(root, record.sourceReference, 'davies_model_source_references',
      `DAVIES_SOURCE:${record.id}`, items, unresolvedReferences);
    addReferencedPaths(root, record.applicabilityEvidenceReference ?? undefined, 'davies_model_applicability_evidence',
      `DAVIES_APPLICABILITY:${record.id}`, items, unresolvedReferences);
    for (const [index, source] of (record.coefficients ?? []).map(value => value.sourceReference)
      .concat((record.ionConditions ?? []).map(value => value.sourceReference)).entries()) {
      addReferencedPaths(root, source, 'davies_coefficient_and_ion_condition_sources',
        `DAVIES_PARAMETER_SOURCE:${record.id}:${index + 1}`, items, unresolvedReferences);
    }
  }
  for (const record of state.surfactantPhaseProperties) {
    addRegistry('surfactant_phase_property_register', `SURFACTANT_PROPERTY:${record.id}`);
    addReferencedPaths(root, record.sourceReference, 'surfactant_phase_property_sources',
      `SURFACTANT_PROPERTY_SOURCE:${record.id}`, items, unresolvedReferences);
  }
  for (const record of state.prompts) {
    addRegistry('canonical_prompt_and_protocol_register', `PROMPT:${record.id}`);
  }
  for (const record of state.pricingRecords) {
    addRegistry('supplier_and_pricing_provenance_register', `PRICING:${record.ingredientId}`);
    addReferencedPaths(root, record.sourceNote, 'supplier_pricing_source_references',
      `PRICING_SOURCE:${record.ingredientId}`, items, unresolvedReferences);
  }
  if (state.engineCountDiscrepancy) {
    addRegistry('engine_count_reconciliation', `ENGINE_COUNT_DISCREPANCY:${state.engineCountDiscrepancy.status}`);
  }
  addRegistry('cross_artifact_governance_status',
    `GOVERNANCE_STATUS:AUTHORITATIVE_PROVENANCE:${state.authoritativeProvenanceStatus ?? 'UNSPECIFIED'}`);
  addRegistry('cross_artifact_governance_status',
    `GOVERNANCE_STATUS:ACCOUNTING_RECONCILIATION:${state.accountingReconciliationStatus ?? 'UNSPECIFIED'}`);
  addRegistry('cross_artifact_governance_status',
    `GOVERNANCE_STATUS:LEDGER_CONSISTENCY:${state.ledgerConsistencyStatus ?? 'UNSPECIFIED'}`);
  for (const blocker of state.activeBlockers) {
    addRegistry('active_phase_blockers', `BLOCKER:${blocker.id}`);
  }
  for (const phase of state.phases.filter(value => value.phaseId === 'phase-4b')) {
    addRegistry('phase4b_closure_deliverables', `PHASE:${phase.phaseId}`);
    for (const [index, deliverable] of phase.keyDeliverables.entries()) {
      addRegistry('phase4b_closure_deliverables', `DELIVERABLE:${phase.phaseId}:${index + 1}`);
      if (deliverable.notes) {
        // Notes remain descriptive metadata; only the canonical registry bytes are pinned here.
      }
    }
  }

  for (const path of GATE_FILES) {
    addFile(root, path, 'executable_gate_contracts', `GATE:${path}`, items, unresolvedReferences);
  }

  const outputPath = options.outputPath
    ? relative(root, resolve(root, options.outputPath)).split(sep).join('/')
    : 'evidence_vault/forensic_reports/generated/PHASE4B_SCOPE_INVENTORY_PARTIAL.json';
  walkFiles(root, 'evidence_vault', outputPath, path => {
    addFile(root, path, path.startsWith('evidence_vault/datasets/')
      ? 'dataset_and_source_archives'
      : path.startsWith('evidence_vault/forensic_reports/')
        ? 'forensic_reports_and_addenda'
        : path.startsWith('evidence_vault/sources/')
          ? 'archived_primary_sources'
          : 'evidence_vault_supporting_artifacts',
    `VAULT_FILE:${path}`, items, unresolvedReferences);
  }, unresolvedReferences, 'evidence_vault_file_enumeration');

  const unique = new Map<string, Phase4BScopeItem>();
  for (const item of items) {
    if (unique.has(item.id)) {
      unresolvedReferences.push({ domain: item.domain, reference: item.id, reason: 'DUPLICATE_SCOPE_ITEM_ID' });
    } else {
      unique.set(item.id, item);
    }
  }
  const finalItems = [...unique.values()].sort((a, b) => a.id.localeCompare(b.id));
  const domainCounts: Record<string, number> = {};
  for (const item of finalItems) domainCounts[item.domain] = (domainCounts[item.domain] ?? 0) + 1;

  // Keep historical audit pointers and citation-only metadata for traceability,
  // but do not present them as missing app files or missing supplier evidence.
  // Current engine dependencies, source-rights URLs, and archive gaps remain blockers.
  const nonBlockingReferences: Phase4BScopeInventory['nonBlockingReferences'] = [];
  const blockingReferences: Phase4BScopeInventory['unresolvedReferences'] = [];
  for (const reference of unresolvedReferences) {
    if (
      reference.reason === 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE' &&
      ['audit_reports_and_addenda', 'audit_inspected_or_changed_files'].includes(reference.domain)
    ) {
      nonBlockingReferences.push({
        domain: reference.domain,
        reference: reference.reference,
        disposition: 'HISTORICAL_AUDIT_POINTER_NOT_REQUIRED_IN_CURRENT_CHECKOUT',
      });
    } else if (
      reference.reason === 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING' &&
      reference.domain === 'evidence_source_references'
    ) {
      nonBlockingReferences.push({
        domain: reference.domain,
        reference: reference.reference,
        disposition: 'CITATION_METADATA_RETAINED_IN_CANONICAL_EVIDENCE_RECORD; SOURCE_BYTES_AND_RIGHTS_ARE_TRACKED_SEPARATELY',
      });
    } else if (
      reference.reason === 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING' &&
      reference.domain === 'supplier_pricing_source_references'
    ) {
      nonBlockingReferences.push({
        domain: reference.domain,
        reference: reference.reference,
        disposition: 'NO_AUDITABLE_SUPPLIER_QUOTE; KEEP_PRICE_NULL_AND_DO_NOT_INVENT_A_VALUE',
      });
    } else {
      blockingReferences.push(reference);
    }
  }

  return {
    schemaVersion: 1,
    status: 'PARTIAL_SCOPE_INVENTORY',
    scope: 'NOT_YET_PHASE_4B_COMPLETE',
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    sourceCommit: options.sourceCommit ?? null,
    items: finalItems,
    unresolvedReferences: blockingReferences,
    nonBlockingReferences,
    domainCounts,
    domainSummaries,
    limitations: [
      'This generated inventory is a discovery and reconciliation aid, not the PHASE4B_COMPLETE review manifest.',
      'A canonical record is pinned to the committed registry file; its external source identity, rights, grade, and scientific applicability still require source-specific disposition.',
      'Generated 430 × 13 applicability screens and matrices are summarized by status; only explicit evidence-reviewed pairs are itemized. All NOT_REVIEWED and NOT_APPROVED states remain visible and are not treated as approvals.',
      'Domain summaries retain complete generated record counts and status distributions even when deterministic rows are not itemized.',
      'Historical missing audit pointers and citation-only metadata are retained as non-blocking references; current engine dependencies, rights, and archive gaps remain blockers.',
      'Pricing notes without an auditable supplier quote remain NULL and are retained as non-blocking notes rather than treated as missing files.',
      'Relative dataset references that cannot be resolved unambiguously are preserved as unresolved rather than guessed.',
      'A complete-scope independent audit is required before freezing the manifest and executing Pass A and Pass B.',
    ],
  };
}

function main(): void {
  const outputArg = process.argv.find(arg => arg.startsWith('--output='));
  const outputPath = outputArg?.slice('--output='.length) ??
    'evidence_vault/forensic_reports/generated/PHASE4B_SCOPE_INVENTORY_PARTIAL.json';
  const sourceCommit = process.env.GITHUB_SHA && /^[a-f0-9]{40}$/i.test(process.env.GITHUB_SHA)
    ? process.env.GITHUB_SHA.toLowerCase()
    : null;
  const inventory = buildPhase4BScopeInventory(process.cwd(), INITIAL_VAULT_STATE, { outputPath, sourceCommit });
  const absoluteOutput = resolve(process.cwd(), outputPath);
  // The generator output is intentionally excluded from its own source enumeration.
  mkdirSync(dirname(absoluteOutput), { recursive: true });
  writeFileSync(absoluteOutput, `${JSON.stringify(inventory, null, 2)}\n`);
  console.log(JSON.stringify({
    status: inventory.status,
    items: inventory.items.length,
    unresolvedReferences: inventory.unresolvedReferences.length,
    domains: inventory.domainCounts,
    output: relative(process.cwd(), absoluteOutput),
  }, null, 2));
}

if (import.meta.main) main();
