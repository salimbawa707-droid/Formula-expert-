import 'fake-indexeddb/auto';
import { webcrypto } from 'node:crypto';
import { db } from '../src/db/database';
import {
  deleteSupplierIngredientEvidence,
  getSupplierIngredientEvidence,
  persistSupplierIngredientEvidence,
  sha256Hex
} from '../src/services/supplierIngredientEvidencePersistence';

Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`FAIL: ${message}`);
}

async function main() {
  await db.open();
  await db.ingredientEvidence.clear();

  const blob = new Blob(['%PDF-1.4\nSupplier TDS bytes'], { type: 'application/pdf' });
  const expectedHash = await sha256Hex(blob);
  const record = await persistSupplierIngredientEvidence({
    ingredientId: 'sles-70',
    exactIdentity: 'Sodium Laureth Sulfate',
    commercialGradeId: 'sles-70-tech',
    supplierName: 'Example Supplier',
    manufacturerName: 'Example Manufacturer',
    productCode: 'SLES70-X',
    documentType: 'TDS',
    documentNumber: 'TDS-001',
    revision: 'Rev 2',
    issuedAt: '2026-10-01',
    parameters: [{
      property: 'active_matter',
      value: 70,
      unit: '%',
      basis: 'as supplied, mass fraction',
      methodId: 'supplier-method-declared',
      resultKind: 'SPECIFICATION_LIMIT'
    }],
    file: { name: 'sles-70-tds.pdf', type: 'application/pdf', size: blob.size, blob }
  });

  assert(record.reviewState === 'USER_SUBMITTED_UNVERIFIED', 'upload must remain unverified');
  assert(record.origin === 'USER_SUPPLIER_UPLOAD', 'origin must be explicit');
  assert(record.sha256 === expectedHash, 'SHA-256 must match the uploaded bytes');
  assert(record.storageReference === `indexeddb://ingredientEvidence/${record.recordId}`, 'storage reference must be local and stable');

  const stored = await db.ingredientEvidence.get(record.recordId);
  assert(stored?.attachment instanceof Blob, 'attachment Blob must be persisted');
  assert(await stored!.attachment!.text() === '%PDF-1.4\nSupplier TDS bytes', 'attachment bytes must survive persistence');

  const gradeRows = await getSupplierIngredientEvidence('sles-70', 'sles-70-tech');
  assert(gradeRows.length === 1 && gradeRows[0].recordId === record.recordId, 'exact-grade query must return the record');
  assert((await getSupplierIngredientEvidence('sles-70', 'sles-28')).length === 0, 'different grade must not inherit evidence');

  let invalidSignatureRejected = false;
  try {
    await persistSupplierIngredientEvidence({
      ingredientId: 'sles-70', exactIdentity: 'Sodium Laureth Sulfate', commercialGradeId: 'sles-70-tech',
      supplierName: 'Example Supplier', manufacturerName: 'Example Manufacturer', productCode: 'SLES70-X',
      documentType: 'TDS', documentNumber: 'TDS-BAD', revision: 'Rev 1', issuedAt: '2026-10-01', parameters: [],
      file: { name: 'not-a-real-pdf.pdf', type: 'application/pdf', size: 9, blob: new Blob(['not a PDF'], { type: 'application/pdf' }) }
    });
  } catch (error) { invalidSignatureRejected = error instanceof Error && error.message.includes('valid PDF signature'); }
  assert(invalidSignatureRejected, 'PDF extension and MIME must not bypass file signature validation');

  let mimeMismatchRejected = false;\n  try {\n    await persistSupplierIngredientEvidence({\n      ingredientId: 'sles-70', exactIdentity: 'Sodium Laureth Sulfate', commercialGradeId: 'sles-70-tech',\n      supplierName: 'Example Supplier', manufacturerName: 'Example Manufacturer', productCode: 'SLES70-X',\n      documentType: 'TDS', documentNumber: 'TDS-MIME', revision: 'Rev 1', issuedAt: '2026-10-01', parameters: [],\n      file: { name: 'mismatch.pdf', type: 'image/png', size: blob.size, blob }\n    });\n  } catch (error) { mimeMismatchRejected = error instanceof Error && error.message.includes('MIME type do not match'); }\n  assert(mimeMismatchRejected, 'declared MIME mismatch must be rejected');\n\n  let unsupportedRejected = false;
  try {
    await persistSupplierIngredientEvidence({
      ingredientId: 'sles-70', exactIdentity: 'Sodium Laureth Sulfate', commercialGradeId: 'sles-70-tech',
      supplierName: 'Example Supplier', manufacturerName: 'Example Manufacturer', productCode: 'SLES70-X',
      documentType: 'TDS', documentNumber: 'TDS-UNSUPPORTED', revision: 'Rev 1', issuedAt: '2026-10-01', parameters: [],
      file: { name: 'payload.exe', type: 'application/octet-stream', size: 4, blob: new Blob(['test']) }
    });
  } catch (error) { unsupportedRejected = error instanceof Error && error.message.includes('Unsupported supplier evidence file'); }
  assert(unsupportedRejected, 'unsupported file extensions must be rejected');

  let rejected = false;
  try {
    await persistSupplierIngredientEvidence({
      ingredientId: 'sles-70',
      exactIdentity: 'Sodium Laureth Sulfate',
      commercialGradeId: 'sles-70-tech',
      supplierName: 'Example Supplier',
      manufacturerName: 'Example Manufacturer',
      productCode: 'SLES70-X',
      documentType: 'COA',
      documentNumber: 'COA-001',
      revision: 'Rev 1',
      issuedAt: '2026-10-01',
      parameters: [],
      file: { name: 'coa.pdf', type: 'application/pdf', size: blob.size, blob }
    });
  } catch (error) {
    rejected = error instanceof Error && error.message.includes('COA_LOT_NUMBER_REQUIRED');
  }
  assert(rejected, 'COA without lot number and measured result must be rejected');

  await deleteSupplierIngredientEvidence(record.recordId);
  assert(!(await db.ingredientEvidence.get(record.recordId)), 'delete must remove the evidence record and attachment');
  await db.close();
  await db.delete();
  console.log('PASS: supplier evidence SHA-256, local Blob persistence, exact-grade isolation, fail-closed COA intake and deletion');
}

main().catch(async error => {
  console.error(error);
  db.close();
  process.exitCode = 1;
});
