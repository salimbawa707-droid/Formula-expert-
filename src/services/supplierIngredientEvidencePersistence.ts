import { db } from '../db/database';
import {
  validateIngredientEvidenceSubmission,
  type IngredientEvidenceDocumentType,
  type IngredientEvidenceParameter,
  type IngredientEvidenceRecord
} from './supplierIngredientEvidenceIntake';

export interface SupplierIngredientEvidenceFile {
  name: string;
  type: string;
  size: number;
  blob: Blob;
}

export interface PersistSupplierIngredientEvidenceInput {
  ingredientId: string;
  exactIdentity: string;
  commercialGradeId: string;
  supplierName: string;
  manufacturerName: string;
  productCode: string;
  documentType: IngredientEvidenceDocumentType;
  documentNumber: string;
  revision: string;
  issuedAt: string;
  lotNumber?: string;
  parameters: IngredientEvidenceParameter[];
  file: SupplierIngredientEvidenceFile;
}

function createRecordId(): string {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new Error('Secure random ID generation is unavailable; evidence was not stored.');
  }
  return `ingev_${globalThis.crypto.randomUUID()}`;
}

export async function sha256Hex(blob: Blob): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto SHA-256 is unavailable; evidence was not stored.');
  }
  const digest = await globalThis.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Persist a supplier document and its exact bytes in the dedicated local
 * IndexedDB evidence table. Successful intake is still USER_SUBMITTED_UNVERIFIED.
 * No remote upload, authenticity check, grade verification or lot approval occurs.
 */
export async function persistSupplierIngredientEvidence(
  input: PersistSupplierIngredientEvidenceInput
): Promise<IngredientEvidenceRecord> {
  const recordId = createRecordId();
  const receivedAt = new Date().toISOString();
  const file = input.file;

  if (!(file.blob instanceof Blob) || file.blob.size !== file.size || file.size <= 0) {
    throw new Error('Selected file metadata does not match its readable Blob.');
  }
  if (!file.name.trim() || !file.type.trim()) {
    throw new Error('File name and MIME type are required.');
  }

  const sha256 = await sha256Hex(file.blob);
  const storageReference = `indexeddb://ingredientEvidence/${recordId}`;
  const validation = validateIngredientEvidenceSubmission({
    ingredientId: input.ingredientId,
    exactIdentity: input.exactIdentity,
    commercialGradeId: input.commercialGradeId,
    supplierName: input.supplierName,
    manufacturerName: input.manufacturerName,
    productCode: input.productCode,
    documentType: input.documentType,
    documentNumber: input.documentNumber,
    revision: input.revision,
    issuedAt: input.issuedAt,
    lotNumber: input.lotNumber,
    fileName: file.name,
    mediaType: file.type,
    sizeBytes: file.size,
    sha256,
    storageReference,
    parameters: input.parameters
  }, { recordId, receivedAt });

  if (!validation.acceptedForReview || !validation.record) {
    throw new Error(`Supplier evidence intake rejected: ${validation.errors.join(', ')}`);
  }

  await db.ingredientEvidence.add({
    ...validation.record,
    attachment: file.blob
  });
  return validation.record;
}

export async function getSupplierIngredientEvidence(
  ingredientId: string,
  commercialGradeId?: string
): Promise<Array<IngredientEvidenceRecord & { attachment?: Blob }>> {
  const rows = await db.ingredientEvidence.where('ingredientId').equals(ingredientId).toArray();
  return rows
    .filter(row => !commercialGradeId || row.commercialGradeId === commercialGradeId)
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

export async function deleteSupplierIngredientEvidence(recordId: string): Promise<void> {
  await db.ingredientEvidence.delete(recordId);
}
