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

const MAX_SUPPLIER_EVIDENCE_BYTES = 20 * 1024 * 1024;

async function validateSupplierEvidenceFile(file: SupplierIngredientEvidenceFile): Promise<string> {
  if (!(file.blob instanceof Blob) || file.blob.size !== file.size || file.size <= 0) throw new Error('Selected file metadata does not match its readable Blob.');
  if (file.size > MAX_SUPPLIER_EVIDENCE_BYTES) throw new Error('Supplier evidence attachment exceeds the 20 MB local storage limit.');
  const extension = file.name.split('.').pop()?.toLowerCase() || '';
  const expectedMime: Record<string, string> = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', txt: 'text/plain', csv: 'text/csv', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  const expected = expectedMime[extension];
  if (!expected) throw new Error('Unsupported supplier evidence file. Use PDF, PNG, JPEG, TXT, CSV or DOCX.');
  const declared = file.type.trim().toLowerCase();
  const compatibleTextMime = extension === 'csv' && declared === 'text/plain';
  if (declared && declared !== expected && declared !== 'application/octet-stream' && !compatibleTextMime) throw new Error('Supplier evidence file extension and declared MIME type do not match.');
  const header = new Uint8Array(await file.blob.slice(0, 16).arrayBuffer());
  const starts = (...signature: number[]) => signature.every((byte, index) => header[index] === byte);
  if (extension === 'pdf' && new TextDecoder().decode(header.slice(0, 5)) !== '%PDF-') throw new Error('Supplier evidence file does not contain a valid PDF signature.');
  if (extension === 'png' && !starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) throw new Error('Supplier evidence file does not contain a valid PNG signature.');
  if ((extension === 'jpg' || extension === 'jpeg') && !starts(0xff, 0xd8, 0xff)) throw new Error('Supplier evidence file does not contain a valid JPEG signature.');
  if (extension === 'docx' && (!starts(0x50, 0x4b, 0x03, 0x04) || (declared && declared !== expected && declared !== 'application/octet-stream'))) throw new Error('DOCX evidence must have the official MIME type and a valid ZIP container signature.');
  if (extension === 'txt' || extension === 'csv') {
    try { const decoded = new TextDecoder('utf-8', { fatal: true }).decode(await file.blob.arrayBuffer()); if (decoded.includes(String.fromCharCode(0))) throw new Error('NUL byte detected'); }
    catch { throw new Error('Supplier evidence text file is not valid UTF-8 text.'); }
  }
  return declared && declared !== 'application/octet-stream' ? declared : expected;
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

  if (!file.name.trim()) throw new Error('File name is required.');
  const mediaType = await validateSupplierEvidenceFile(file);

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
    mediaType,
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
