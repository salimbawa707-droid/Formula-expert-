import { UNIVERSAL_INGREDIENTS } from './universalIngredientLibrary.ts';
import {
  MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE,
  type SupplierDocumentGateState
} from './masterIngredientSupplierEvidenceGate.ts';

export const INGREDIENT_DOCUMENT_BATCH_SIZE = 50;

export interface IngredientDocumentEvidenceQueueRow {
  sequence: number;
  batchNumber: number;
  positionInBatch: number;
  ingredientId: string;
  ingredientName: string;
  casNumber: string | null;
  inciName: string;
  supplierSdsState: SupplierDocumentGateState;
  matchingLotCoAState: SupplierDocumentGateState;
  supplierName: string | null;
  manufacturerName: string | null;
  exactProductCode: string | null;
  /** Catalog hints are not verified supplier/manufacturer identifiers. */
  catalogManufacturerHint: string | null;
  catalogProductNameHint: string | null;
  lotNumber: string | null;
  sdsDocumentReference: string | null;
  coADocumentReference: string | null;
  blockers: string[];
  complete: boolean;
}

const evidenceByIngredientId = new Map(
  MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE.map(row => [row.ingredientId, row])
);

/**
 * Stable 50-record acquisition queue over the canonical ingredient catalog.
 * It is an intake tracker, not a claim that documents have been received.
 * SDS must match the exact supplier grade; CoA must match the received lot.
 */
export const MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE: IngredientDocumentEvidenceQueueRow[] =
  UNIVERSAL_INGREDIENTS.map((ingredient, index) => {
    const evidence = evidenceByIngredientId.get(ingredient.id);
    const supplierSdsState = evidence?.supplierSdsState ?? 'NOT_PROVIDED';
    const matchingLotCoAState = evidence?.lotCoAState ?? 'NOT_PROVIDED';
    const complete =
      supplierSdsState === 'VERIFIED_FOR_EXACT_GRADE' &&
      matchingLotCoAState === 'VERIFIED_FOR_EXACT_GRADE';
    return {
      sequence: index + 1,
      batchNumber: Math.floor(index / INGREDIENT_DOCUMENT_BATCH_SIZE) + 1,
      positionInBatch: (index % INGREDIENT_DOCUMENT_BATCH_SIZE) + 1,
      ingredientId: ingredient.id,
      ingredientName: ingredient.name,
      casNumber: ingredient.casNumber,
      inciName: ingredient.inciName,
      supplierSdsState,
      matchingLotCoAState,
      supplierName: evidence?.supplierName ?? null,
      // Evidence-gate fields are the only source for actual supplier-grade identity.
      // Catalog manufacturer/product labels remain separately marked as unverified hints.
      manufacturerName: null,
      exactProductCode: null,
      catalogManufacturerHint: ingredient.manufacturer ?? null,
      catalogProductNameHint: ingredient.productName ?? null,
      lotNumber: evidence?.lotNumber ?? null,
      sdsDocumentReference: null,
      coADocumentReference: null,
      blockers: [
        ...(supplierSdsState !== 'VERIFIED_FOR_EXACT_GRADE'
          ? ['Exact-grade supplier SDS not verified'] : []),
        ...(matchingLotCoAState !== 'VERIFIED_FOR_EXACT_GRADE'
          ? ['Matching received-lot CoA not verified'] : []),
        ...(!evidence?.supplierName ? ['Actual supplier identity not recorded'] : []),
        ...(!evidence?.manufacturerName ? ['Actual manufacturer identity not recorded'] : []),
        ...(!evidence?.exactProductCode ? ['Exact commercial grade/product code not recorded'] : [])
      ],
      complete
    };
  });

export function getIngredientDocumentEvidenceBatchSummary() {
  const rows = MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE;
  const batchNumbers = [...new Set(rows.map(row => row.batchNumber))].sort((a, b) => a - b);
  return {
    ingredientCount: rows.length,
    uniqueIngredientIds: new Set(rows.map(row => row.ingredientId)).size,
    duplicateIngredientIds: rows.length - new Set(rows.map(row => row.ingredientId)).size,
    batchSize: INGREDIENT_DOCUMENT_BATCH_SIZE,
    batchCount: batchNumbers.length,
    batchSizes: batchNumbers.map(batchNumber =>
      rows.filter(row => row.batchNumber === batchNumber).length
    ),
    sdsVerified: rows.filter(row => row.supplierSdsState === 'VERIFIED_FOR_EXACT_GRADE').length,
    matchingLotCoAVerified: rows.filter(row => row.matchingLotCoAState === 'VERIFIED_FOR_EXACT_GRADE').length,
    fullyDocumentedIngredients: rows.filter(row => row.complete).length,
    pendingSds: rows.filter(row => row.supplierSdsState !== 'VERIFIED_FOR_EXACT_GRADE').length,
    pendingMatchingLotCoA: rows.filter(row => row.matchingLotCoAState !== 'VERIFIED_FOR_EXACT_GRADE').length,
    completedBatches: batchNumbers.filter(batchNumber =>
      rows.filter(row => row.batchNumber === batchNumber).every(row => row.complete)
    ).length,
    batches: batchNumbers.map(batchNumber => {
      const batchRows = rows.filter(row => row.batchNumber === batchNumber);
      return {
        batchNumber,
        firstSequence: batchRows[0]?.sequence ?? null,
        lastSequence: batchRows[batchRows.length - 1]?.sequence ?? null,
        ingredientCount: batchRows.length,
        sdsVerified: batchRows.filter(row => row.supplierSdsState === 'VERIFIED_FOR_EXACT_GRADE').length,
        coAVerified: batchRows.filter(row => row.matchingLotCoAState === 'VERIFIED_FOR_EXACT_GRADE').length,
        fullyDocumented: batchRows.filter(row => row.complete).length,
        status: batchRows.every(row => row.complete) ? 'COMPLETE' as const : 'OPEN' as const
      };
    })
  };
}
