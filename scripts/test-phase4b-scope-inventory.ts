import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { buildPhase4BScopeInventory } from './generate-phase4b-scope-inventory.ts';
import type { VaultState } from '../src/domain/vault/types.ts';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary.ts';
import { CANONICAL_PRODUCT_CATEGORY_IDS } from '../src/domain/productTaxonomy.ts';
import { MASTER_INGREDIENT_APPLICABILITY_SCREEN } from '../src/data/masterIngredientApplicabilityScreen.ts';
import { MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE } from '../src/data/masterIngredientSupplierEvidenceGate.ts';

const root = mkdtempSync(resolve(tmpdir(), 'phase4b-scope-inventory-'));
try {
  const files = [
    'src/domain/vault/initialData.ts',
    'src/domain/vault/schemaDefaults.ts',
    'src/domain/vault/types.ts',
    'src/utils/vault/phase4bAIReview.ts',
    'src/utils/vault/vaultLogic.ts',
    'src/utils/vault/evidenceVaultIntegrityValidator.ts',
    'scripts/validate-phase4b-ai-review-artifacts.ts',
    'scripts/test-phase4b-ai-review-artifacts.ts',
    'scripts/test_validate_phase4b_ai_execution_receipts.py',
    'scripts/validate_phase4b_ai_execution_receipts.py',
    '.github/workflows/current-release-quality-gates.yml',
    '.github/copilot-instructions.md',
    'src/data/universalIngredientLibrary.ts',
    'src/domain/productTaxonomy.ts',
    'src/domain/ingredients/ingredientIdentitySSOT.ts',
    'src/data/ingredientFunctionalRouting.ts',
    'src/data/masterIngredientIdentityCoverage.ts',
    'src/data/masterIngredientSupplierEvidenceGate.ts',
    'src/data/masterIngredientDocumentEvidenceBatches.ts',
    'src/data/masterIngredientApplicabilityScreen.ts',
    'src/data/ingredientApplicabilityReviewMatrix.ts',
    'src/data/ingredientApplicabilityEvidenceReviews.ts',
    'src/services/phase4bAutonomyEngine.ts',
    'src/services/phase4bAutonomyEngine.test.ts',
    'src/services/phase4bEvidenceSnapshot.ts',
    'src/services/phase4bEvidenceSnapshot.test.ts',
    'src/utils/__tests__/vaultLogic.regression.test.ts',
    'scripts/generate-phase4b-scope-inventory.ts',
    'scripts/test-phase4b-scope-inventory.ts',
    'scripts/test-master-ingredient-identity-coverage.ts',
    'scripts/test-master-ingredient-supplier-evidence-gate.ts',
    'scripts/test-master-ingredient-applicability-screen.ts',
    'scripts/test-ingredient-applicability-review-matrix.ts',
    'scripts/test-phase4b-dataset-ledger-reconciliation.ts',
    'docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md',
    'docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md',
    'evidence_vault/forensic_reports/PHASE4B_AI_EXECUTION_RECEIPT_PROTOCOL_v2.md',
    'evidence_vault/ai_review/prompts/PASS_A_SOURCE_FIRST_TRANSCRIPTION_v1.md',
    'evidence_vault/ai_review/prompts/PASS_B_INDEPENDENT_SOURCE_RECHECK_v1.md',
    'evidence_vault/forensic_reports/PHASE4B_AUTHORITATIVE_REVIEW_SCOPE_INVENTORY_BOOTSTRAP_2026-12-30.md',
    'evidence_vault/datasets/source-register.csv',
    'src/domain/engine.ts',
    'src/domain/dependencyEngine.ts',
    'evidence_vault/forensic_reports/license.md',
    'evidence_vault/forensic_reports/audit.md',
    'evidence_vault/forensic_reports/metric.md',
    'evidence_vault/forensic_reports/history.md',
    'evidence_vault/forensic_reports/davies.md',
    'evidence_vault/forensic_reports/surfactant.md',
    'evidence_vault/forensic_reports/pricing.md',
    'evidence_vault/datasets/sample/raw.csv',
  ];
  for (const path of files) {
    const absolute = resolve(root, path);
    mkdirSync(resolve(absolute, '..'), { recursive: true });
    writeFileSync(absolute, `fixture:${path}\n`);
  }
  const sourceRegister = resolve(root, 'evidence_vault/datasets/source-register.csv');
  mkdirSync(resolve(sourceRegister, '..'), { recursive: true });
  writeFileSync(sourceRegister,
    'source_id,source,title_or_file,source_type,license_status,sha256_or_md5,engine_family,applicability,status,next_action\n' +
    'SRC-OPEN,https://example.invalid/open,Open source,paper,CC-BY-4.0,NOT_MIRRORED,CMC,REFERENCE_ONLY,NOT_ARCHIVED,Archive and verify\n' +
    'SRC-RESTRICTED,https://example.invalid/restricted,Restricted source,paper,REVIEW_PENDING_COPYRIGHT,NOT_ARCHIVED,CMC,REFERENCE_ONLY,NOT_ARCHIVED,Resolve rights\n');

  const state = {
    version: 'test-vault-v1',
    exportedAt: '2026-12-30T00:00:00.000Z',
    engineCountDiscrepancy: { claimedA: 64, reconciledFiles: 55, claimedSubmodules: 97, status: 'REPORTED_UNVERIFIED', notes: 'fixture' },
    authoritativeProvenanceStatus: 'NOT_INDEPENDENTLY_VERIFIED',
    accountingReconciliationStatus: 'UNRESOLVED',
    ledgerConsistencyStatus: 'INCONSISTENT',
    evidence: [{
      id: 'EVD-TEST',
      licenseEvidenceReference: 'evidence_vault/forensic_reports/license.md',
      sourcePublicationRef: 'https://example.invalid/paper',
    }, {
      id: 'EVD-TEST-DESCRIPTIVE',
      licenseEvidenceReference: 'evidence_vault/forensic_reports/license.md',
      sourcePublicationRef: 'supplier dossier described in historical notes; canonical source mapping pending',
    }],
    prompts: [],
    pricingRecords: [{ ingredientId: 'ING-TEST', sourceNote: 'evidence_vault/forensic_reports/pricing.md' }],
    inventoryMetrics: [{ id: 'METRIC-TEST', sourceReference: 'evidence_vault/forensic_reports/metric.md' }],
    historicalReconciliations: [{ id: 'HIST-TEST', sourceReference: 'evidence_vault/forensic_reports/history.md' }],
    daviesActivityModels: [{
      id: 'DAVIES-TEST',
      sourceReference: 'evidence_vault/forensic_reports/davies.md',
      applicabilityEvidenceReference: null,
      coefficients: [],
      ionConditions: [],
    }],
    surfactantPhaseProperties: [{ id: 'SURF-TEST', sourceReference: 'evidence_vault/forensic_reports/surfactant.md' }],
    datasets: [{
      id: 'DATA-TEST',
      localFileReference: 'evidence_vault/datasets/sample/',
    }],
    engines: [
      { id: 'ENG-TEST', sourceFile: 'src/domain/engine.ts', dependencies: ['ENG-DEPENDENCY', 'src/core/missing.ts', 'ENG-UNKNOWN'] },
      { id: 'ENG-DEPENDENCY', sourceFile: 'src/domain/dependencyEngine.ts', dependencies: [] },
    ],
    audits: [{
      id: 'AUDIT-TEST',
      reportPathOrRef: 'evidence_vault/forensic_reports/audit.md',
      filesInspected: ['src/domain/engine.ts'],
      filesChanged: [],
    }, {
      id: 'AUDIT-LEGACY-MISSING',
      reportPathOrRef: 'reports/audit_phase1_pricing_integrity.md',
      filesInspected: [],
      filesChanged: [],
    }, {
      id: 'AUDIT-DOCS-MISSING',
      reportPathOrRef: 'docs/scientific_evidence_inventory_v1.md',
      filesInspected: [],
      filesChanged: [],
    }],
    activeBlockers: [{ id: 'BLK-TEST' }],
    phases: [{ phaseId: 'phase-4b', keyDeliverables: [{ title: 'closure', notes: 'test' }] }],
  } as unknown as VaultState;

  const inventory = buildPhase4BScopeInventory(root, state, {
    generatedAt: '2026-12-30T00:00:00.000Z',
    sourceCommit: 'test-commit',
    outputPath: 'evidence_vault/forensic_reports/generated/test-inventory.json',
  });
  assert.equal(inventory.status, 'PARTIAL_SCOPE_INVENTORY');
  assert.equal(inventory.scope, 'NOT_YET_PHASE_4B_COMPLETE');
  assert.ok(inventory.items.some(item => item.id === 'EVIDENCE:EVD-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'DATASET:DATA-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'INVENTORY_METRIC:METRIC-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'HISTORICAL_RECONCILIATION:HIST-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'DAVIES_MODEL:DAVIES-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'SURFACTANT_PROPERTY:SURF-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'PRICING:ING-TEST'));
  assert.ok(inventory.items.some(item => item.id === 'VAULT_STATE_VERSION:test-vault-v1'));
  assert.ok(inventory.items.some(item => item.id === 'VAULT_EXPORTED_AT:2026-12-30T00:00:00.000Z'));
  assert.ok(inventory.items.some(item => item.id === 'ENGINE_COUNT_DISCREPANCY:REPORTED_UNVERIFIED'));
  assert.ok(inventory.items.some(item => item.id === 'ENGINE_DEPENDENCY_TARGET:ENG-TEST:1:ENG-DEPENDENCY'));
  assert.ok(inventory.items.some(item => item.sourceRef === 'src/domain/dependencyEngine.ts'));
  assert.ok(inventory.unresolvedReferences.some(item => item.reference === 'src/core/missing.ts' && item.reason === 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE'));
  assert.ok(inventory.unresolvedReferences.some(item => item.reference === 'ENG-UNKNOWN' && item.reason === 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING'));
  assert.ok(inventory.items.some(item => item.id === 'GOVERNANCE_STATUS:AUTHORITATIVE_PROVENANCE:NOT_INDEPENDENTLY_VERIFIED'));
  assert.ok(inventory.items.some(item => item.id === 'GOVERNANCE_STATUS:ACCOUNTING_RECONCILIATION:UNRESOLVED'));
  assert.ok(inventory.items.some(item => item.id === 'GOVERNANCE_STATUS:LEDGER_CONSISTENCY:INCONSISTENT'));
  for (const gatePath of [
    'src/services/phase4bAutonomyEngine.ts',
    'src/services/phase4bAutonomyEngine.test.ts',
    'src/services/phase4bEvidenceSnapshot.ts',
    'src/services/phase4bEvidenceSnapshot.test.ts',
    'src/utils/__tests__/vaultLogic.regression.test.ts',
    'scripts/generate-phase4b-scope-inventory.ts',
    'scripts/test-phase4b-scope-inventory.ts',
    'docs/PHASE4B_AI_SCIENTIFIC_VALIDATION_POLICY.md',
    'docs/PHASE4B_AI_ONLY_REVIEW_PROTOCOL_v2.md',
    '.github/copilot-instructions.md',
  ]) {
    assert.ok(inventory.items.some(item => item.id === `GATE:${gatePath}`),
      `authoritative Phase 4B review scope must pin ${gatePath}`);
  }
  assert.ok(inventory.items.some(item => item.id === `INGREDIENT:${UNIVERSAL_INGREDIENTS[0].id}`),
    'every canonical ingredient identity must be enumerated by stable ID');
  assert.ok(inventory.items.some(item => item.id === `PRODUCT_CATEGORY:${CANONICAL_PRODUCT_CATEGORY_IDS[0]}`),
    'every canonical finished-product category must be enumerated');
  assert.ok(inventory.items.some(item => item.id === `SUPPLIER_EVIDENCE:${MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE[0].ingredientId}`),
    'supplier-grade and lot evidence status must be enumerated per ingredient');
  assert.ok(inventory.items.some(item => item.id === `APPLICABILITY:${MASTER_INGREDIENT_APPLICABILITY_SCREEN[0].ingredientId}:${MASTER_INGREDIENT_APPLICABILITY_SCREEN[0].productCategory}`),
    'ingredient/category applicability screen must be enumerated per pair');
  assert.equal(inventory.items.some(item => item.id === 'VAULT_FILE:evidence_vault/ai_review/prompts/PASS_A_SOURCE_FIRST_TRANSCRIPTION_v1.md'), false,
    'Pass A prompt must be pinned separately, not included in the shared source manifest');
  assert.equal(inventory.items.some(item => item.id === 'VAULT_FILE:evidence_vault/ai_review/prompts/PASS_B_INDEPENDENT_SOURCE_RECHECK_v1.md'), false,
    'Pass B prompt must be pinned separately, not included in the shared source manifest');
  assert.ok(inventory.limitations.some(item => item.includes('preserves Pass B blinding')));
  assert.ok(inventory.items.some(item => item.id === 'SOURCE_REGISTER:SRC-OPEN'));
  assert.ok(inventory.items.some(item => item.id === 'SOURCE_REGISTER:SRC-RESTRICTED'));
  assert.ok(inventory.unresolvedReferences.some(item => item.reference === 'SRC-RESTRICTED' && item.reason.startsWith('RIGHTS_DISPOSITION_REQUIRES_REVIEW:')));
  assert.ok(inventory.unresolvedReferences.some(item => item.reference === 'SRC-OPEN' && item.reason.startsWith('SOURCE_ARCHIVE_OR_ACCESS_GAP:')));
  assert.ok(inventory.items.some(item => item.sourceRef === 'evidence_vault/datasets/sample/raw.csv'));
  const raw = inventory.items.find(item => item.sourceRef === 'evidence_vault/datasets/sample/raw.csv');
  assert.ok(raw);
  assert.equal(raw.sourceSha256, createHash('sha256').update(readFileSync(resolve(root, raw.sourceRef))).digest('hex'));
  assert.ok(inventory.unresolvedReferences.some(item => item.reason === 'EXTERNAL_URL_REQUIRES_SOURCE_AND_LICENSE_DISPOSITION'));
  assert.ok(inventory.unresolvedReferences.some(item => item.reason === 'DESCRIPTIVE_REFERENCE_REQUIRES_CANONICAL_SOURCE_MAPPING'));
  assert.ok(inventory.unresolvedReferences.some(item =>
    item.reference === 'reports/audit_phase1_pricing_integrity.md' &&
    item.reason === 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE'));
  assert.ok(inventory.unresolvedReferences.some(item =>
    item.reference === 'docs/scientific_evidence_inventory_v1.md' &&
    item.reason === 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE'));

  writeFileSync(resolve(root, 'outside.txt'), 'outside');
  symlinkSync(resolve(root, 'outside.txt'), resolve(root, 'evidence_vault/datasets/sample/linked.csv'));
  const withSymlink = buildPhase4BScopeInventory(root, state);
  assert.ok(withSymlink.unresolvedReferences.some(item =>
    item.reference === 'evidence_vault/datasets/sample/linked.csv' && item.reason === 'SYMLINK_NOT_ALLOWED'));

  // The top-level evidence_vault path must also be rejected before enumeration.
  const symlinkRoot = mkdtempSync(resolve(tmpdir(), 'phase4b-scope-root-symlink-'));
  try {
    const repoRoot = resolve(symlinkRoot, 'repo');
    const outsideVault = resolve(symlinkRoot, 'outside-vault');
    mkdirSync(repoRoot, { recursive: true });
    mkdirSync(resolve(outsideVault, 'forensic_reports'), { recursive: true });
    writeFileSync(resolve(outsideVault, 'forensic_reports/outside.md'), 'outside');
    symlinkSync(outsideVault, resolve(repoRoot, 'evidence_vault'), 'dir');
    const withRootSymlink = buildPhase4BScopeInventory(repoRoot, state);
    assert.ok(withRootSymlink.unresolvedReferences.some(item =>
      item.reference === 'evidence_vault' && item.reason === 'SYMLINK_NOT_ALLOWED'));
    assert.ok(!withRootSymlink.items.some(item => item.sourceRef.startsWith('evidence_vault/')));
  } finally {
    rmSync(symlinkRoot, { recursive: true, force: true });
  }

  const missingState = {
    ...state,
    datasets: [{ id: 'DATA-MISSING', localFileReference: 'evidence_vault/datasets/missing.csv' }],
  } as unknown as VaultState;
  const withMissing = buildPhase4BScopeInventory(root, missingState);
  assert.ok(withMissing.unresolvedReferences.some(item =>
    item.reference === 'evidence_vault/datasets/missing.csv' && item.reason === 'PATH_NOT_PRESENT_IN_CHECKED_OUT_TREE'));

  console.log('Phase 4B scope inventory generator tests: all assertions passed.');
} finally {
  rmSync(root, { recursive: true, force: true });
}
