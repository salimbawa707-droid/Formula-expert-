import { MASTER_INGREDIENT_IDENTITY_COVERAGE } from '../data/masterIngredientIdentityCoverage.ts';
import { MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE } from '../data/masterIngredientSupplierEvidenceGate.ts';
import { MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE } from '../data/masterIngredientDocumentEvidenceBatches.ts';
import type { Phase4BEvidenceState } from './phase4bAutonomyEngine.ts';

type IdentityRow = {
  ingredientId: string;
  identityCoverageStatus: string;
};
type SupplierGateRow = {
  ingredientId: string;
  identityCrosswalkStatus: string;
  identityRouteStatus: 'ROUTED' | 'UNMAPPED' | 'BLOCKED';
  supplierSdsState: string;
  lotCoAState: string;
  formulaApplicabilityState: string;
  namedFormulaId: string | null;
};
type DocumentQueueRow = {
  ingredientId: string;
  supplierSdsState: string;
  matchingLotCoAState: string;
};

export interface Phase4BEvidenceSnapshot {
  source: 'COMMITTED_MASTER_EVIDENCE_GATES';
  generatedAt: string;
  evidenceState: Phase4BEvidenceState;
  integrity: {
    uniqueIngredientIds: number;
    duplicateIngredientIds: number;
    identityCoverageRows: number;
    supplierGateRows: number;
    documentQueueRows: number;
    documentQueueMatchesSupplierGate: boolean;
  };
}

/**
 * Derive planning counts from the committed identity crosswalk, supplier gate
 * and document acquisition queue. No caller-supplied count can mark evidence
 * as verified. These registries are currently committed, read-only source
 * data; this function does not imply a live supplier/LIMS database connection.
 */
export function buildPhase4BEvidenceSnapshot(
  identityRows: readonly IdentityRow[] = MASTER_INGREDIENT_IDENTITY_COVERAGE,
  supplierRows: readonly SupplierGateRow[] = MASTER_INGREDIENT_SUPPLIER_EVIDENCE_GATE,
  queueRows: readonly DocumentQueueRow[] = MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE
): Phase4BEvidenceSnapshot {
  const ids = supplierRows.map(row => row.ingredientId);
  const uniqueIds = new Set(ids);
  const duplicateIngredientIds = ids.length - uniqueIds.size;
  if (ids.length === 0 || duplicateIngredientIds > 0) {
    throw new Error('Authoritative supplier evidence gate must contain a non-empty, unique ingredient inventory.');
  }

  const identityById = new Map(identityRows.map(row => [row.ingredientId, row]));
  const queueById = new Map(queueRows.map(row => [row.ingredientId, row]));
  if (identityById.size !== identityRows.length || queueById.size !== queueRows.length) {
    throw new Error('Identity coverage and document queue must not contain duplicate ingredient IDs.');
  }
  const supplierIds = [...uniqueIds].sort();
  const identityIds = [...identityById.keys()].sort();
  const queueIds = [...queueById.keys()].sort();
  const sameIds = (left: string[], right: string[]) =>
    left.length === right.length && left.every((id, index) => id === right[index]);
  if (!sameIds(supplierIds, identityIds) || !sameIds(supplierIds, queueIds)) {
    throw new Error('Identity coverage, supplier gate and document queue inventories do not reconcile.');
  }

  const identityMatchesSupplierGate = supplierRows.every(row =>
    identityById.get(row.ingredientId)!.identityCoverageStatus === row.identityCrosswalkStatus
  );
  if (!identityMatchesSupplierGate) {
    throw new Error('Identity coverage states do not match the supplier evidence gate.');
  }

  const queueMatchesSupplierGate = supplierRows.every(row => {
    const queue = queueById.get(row.ingredientId)!;
    return queue.supplierSdsState === row.supplierSdsState &&
      queue.matchingLotCoAState === row.lotCoAState;
  });
  if (!queueMatchesSupplierGate) {
    throw new Error('Document queue states do not match the supplier evidence gate.');
  }

  const exactIdentityIds = supplierRows.filter(row =>
    identityById.get(row.ingredientId)!.identityCoverageStatus === 'EXACT_CAS_INCI_SSOT_MATCH' &&
    row.identityRouteStatus === 'ROUTED'
  ).length;
  const ambiguousIdentityCount = supplierRows.filter(row =>
    identityById.get(row.ingredientId)!.identityCoverageStatus === 'CAS_INCI_CONFLICT_OR_AMBIGUOUS' ||
    row.identityRouteStatus === 'BLOCKED'
  ).length;
  const formulaScope = supplierRows.filter(row =>
    row.namedFormulaId !== null || row.formulaApplicabilityState !== 'NOT_TESTED'
  );

  return {
    source: 'COMMITTED_MASTER_EVIDENCE_GATES',
    generatedAt: new Date().toISOString(),
    evidenceState: {
      catalogIngredientCount: supplierRows.length,
      unresolvedIdentityCount: supplierRows.length - exactIdentityIds,
      unresolvedSourceConflictCount: ambiguousIdentityCount,
      verifiedExactGradeSdsCount: supplierRows.filter(row => row.supplierSdsState === 'VERIFIED_FOR_EXACT_GRADE').length,
      verifiedMatchingLotCoaCount: supplierRows.filter(row => row.lotCoAState === 'VERIFIED_FOR_EXACT_GRADE').length,
      formulaApplicabilityValidatedCount: formulaScope.filter(row =>
        row.formulaApplicabilityState === 'VALIDATED_FOR_NAMED_FORMULA'
      ).length,
      // Only named-formula records explicitly entered in the evidence gate
      // count as required. Zero means the scope has not yet been registered;
      // the closure planner independently keeps that state blocked.
      requiredFormulaApplicabilityCount: formulaScope.length
    },
    integrity: {
      uniqueIngredientIds: uniqueIds.size,
      duplicateIngredientIds,
      identityCoverageRows: identityRows.length,
      supplierGateRows: supplierRows.length,
      documentQueueRows: queueRows.length,
      documentQueueMatchesSupplierGate: queueMatchesSupplierGate
    }
  };
}

export function getCurrentPhase4BEvidenceSnapshot(): Phase4BEvidenceSnapshot {
  return buildPhase4BEvidenceSnapshot();
}
