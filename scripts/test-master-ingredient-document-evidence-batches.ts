import assert from 'node:assert/strict';
import { UNIVERSAL_INGREDIENTS } from '../src/data/universalIngredientLibrary';
import {
  INGREDIENT_DOCUMENT_BATCH_SIZE,
  MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE,
  getIngredientDocumentEvidenceBatchSummary
} from '../src/data/masterIngredientDocumentEvidenceBatches';

const summary = getIngredientDocumentEvidenceBatchSummary();
assert.equal(summary.ingredientCount, UNIVERSAL_INGREDIENTS.length);
assert.equal(summary.uniqueIngredientIds, UNIVERSAL_INGREDIENTS.length);
assert.equal(summary.duplicateIngredientIds, 0);
assert.equal(summary.batchSize, 50);
assert.equal(summary.batchCount, Math.ceil(UNIVERSAL_INGREDIENTS.length / 50));
assert.deepEqual(summary.batchSizes.slice(0, -1), Array(Math.floor(UNIVERSAL_INGREDIENTS.length / 50)).fill(50));
assert.equal(summary.batchSizes.reduce((sum, count) => sum + count, 0), UNIVERSAL_INGREDIENTS.length);
assert.equal(MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE.length, UNIVERSAL_INGREDIENTS.length);

for (const [index, row] of MASTER_INGREDIENT_DOCUMENT_EVIDENCE_QUEUE.entries()) {
  assert.equal(row.sequence, index + 1);
  assert.equal(row.ingredientId, UNIVERSAL_INGREDIENTS[index].id);
  assert.equal(row.batchNumber, Math.floor(index / INGREDIENT_DOCUMENT_BATCH_SIZE) + 1);
  assert.equal(row.positionInBatch, (index % INGREDIENT_DOCUMENT_BATCH_SIZE) + 1);
  assert.equal(row.sdsDocumentReference, null, 'no SDS document can be fabricated');
  assert.equal(row.coADocumentReference, null, 'no lot CoA document can be fabricated');
  assert.equal(row.manufacturerName, null, 'catalog manufacturer labels must not be presented as verified manufacturers');
  assert.equal(row.exactProductCode, null, 'catalog product names must not be presented as supplier product codes');
  assert.equal(row.catalogManufacturerHint, UNIVERSAL_INGREDIENTS[index].manufacturer ?? null);
  assert.equal(row.catalogProductNameHint, UNIVERSAL_INGREDIENTS[index].productName ?? null);
  assert.equal(row.complete,
    row.supplierSdsState === 'VERIFIED_FOR_EXACT_GRADE' &&
    row.matchingLotCoAState === 'VERIFIED_FOR_EXACT_GRADE');
}

assert.equal(summary.sdsVerified, 0, 'initial catalog gate has no verified exact-grade supplier SDS');
assert.equal(summary.matchingLotCoAVerified, 0, 'initial catalog gate has no matching-lot CoA');
assert.equal(summary.fullyDocumentedIngredients, 0);
assert.equal(summary.completedBatches, 0);
assert(summary.pendingSds > 0);
assert(summary.pendingMatchingLotCoA > 0);
assert(summary.batches.every(batch => batch.status === 'OPEN'));

console.log('MASTER INGREDIENT SDS + LOT CoA 50-RECORD BATCH QUEUE PASS');
console.log(JSON.stringify(summary, null, 2));
