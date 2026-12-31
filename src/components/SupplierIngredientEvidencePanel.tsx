import React, { useCallback, useEffect, useState } from 'react';
import { db } from '../db/database';
import { UNIVERSAL_INGREDIENTS } from '../data/universalIngredientLibrary';
import {
  deleteSupplierIngredientEvidence,
  persistSupplierIngredientEvidence
} from '../services/supplierIngredientEvidencePersistence';
import type {
  IngredientEvidenceDocumentType,
  IngredientEvidenceParameter,
  IngredientEvidenceRecord
} from '../services/supplierIngredientEvidenceIntake';

type StoredEvidence = IngredientEvidenceRecord & { attachment?: Blob };

const inputClass = 'mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white';
const labelClass = 'block text-xs font-semibold text-slate-300';

function blankParameter(): IngredientEvidenceParameter {
  return { property: '', value: '', unit: '', basis: '', methodId: '', testConditions: '', resultKind: 'TYPICAL_VALUE' };
}

export default function SupplierIngredientEvidencePanel() {
  const [records, setRecords] = useState<StoredEvidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [ingredientId, setIngredientId] = useState('');
  const [exactIdentity, setExactIdentity] = useState('');
  const [commercialGradeId, setCommercialGradeId] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [manufacturerName, setManufacturerName] = useState('');
  const [productCode, setProductCode] = useState('');
  const [documentType, setDocumentType] = useState<IngredientEvidenceDocumentType>('TDS');
  const [documentNumber, setDocumentNumber] = useState('');
  const [revision, setRevision] = useState('');
  const [issuedAt, setIssuedAt] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [parameters, setParameters] = useState<IngredientEvidenceParameter[]>([blankParameter()]);
  const [file, setFile] = useState<File | null>(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await db.ingredientEvidence.orderBy('receivedAt').reverse().toArray();
      setRecords(rows as StoredEvidence[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load supplier evidence records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadRecords(); }, [loadRecords]);

  const updateParameter = (index: number, patch: Partial<IngredientEvidenceParameter>) => {
    setParameters(current => current.map((item, i) => i === index ? { ...item, ...patch } : item));
  };

  const resetForm = () => {
    setIngredientId(''); setExactIdentity(''); setCommercialGradeId('');
    setSupplierName(''); setManufacturerName(''); setProductCode('');
    setDocumentType('TDS'); setDocumentNumber(''); setRevision('');
    setIssuedAt(''); setLotNumber(''); setParameters([blankParameter()]); setFile(null);
    const picker = document.getElementById('supplier-evidence-file') as HTMLInputElement | null;
    if (picker) picker.value = '';
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(''); setSuccess('');
    if (!file) { setError('Select the original supplier document file.'); return; }
    if (documentType === 'COA' && !lotNumber.trim()) { setError('COA requires the exact lot / batch number.'); return; }
    const usedParameters = parameters.filter(p => p.property.trim() || String(p.value).trim() || p.unit.trim() || p.methodId.trim());
    if (documentType === 'COA' && (!usedParameters.length || usedParameters.some(p => p.resultKind !== 'MEASURED_RESULT'))) {
      setError('Every COA parameter must be a measured result with its unit, basis and method.'); return;
    }
    setSaving(true);
    try {
      const saved = await persistSupplierIngredientEvidence({
        ingredientId, exactIdentity, commercialGradeId, supplierName, manufacturerName, productCode,
        documentType, documentNumber, revision, issuedAt, lotNumber: lotNumber.trim() || undefined,
        parameters: usedParameters, file: { name: file.name, type: file.type, size: file.size, blob: file }
      });
      setSuccess(`Stored locally. Record ${saved.recordId} remains USER_SUBMITTED_UNVERIFIED.`);
      resetForm();
      await loadRecords();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Supplier evidence could not be stored.');
    } finally {
      setSaving(false);
    }
  };

  const download = (record: StoredEvidence) => {
    if (!record.attachment) return;
    const url = URL.createObjectURL(record.attachment);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = record.fileName;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const remove = async (recordId: string) => {
    if (!window.confirm('Delete this supplier evidence record and its local attachment?')) return;
    try { await deleteSupplierIngredientEvidence(recordId); await loadRecords(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete supplier evidence.'); }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-cyan-500/25 bg-[#0e1629] p-5" aria-labelledby="supplier-evidence-title">
      <div>
        <h2 id="supplier-evidence-title" className="text-lg font-bold text-white">Supplier ingredient evidence intake</h2>
        <p className="mt-1 text-sm text-slate-400">Dedicated TDS / SDS / COA intake for an exact ingredient and commercial grade. Original files stay on this device.</p>
      </div>
      <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-xs text-amber-100">
        <strong>Evidence status:</strong> Every upload is stored as USER_SUBMITTED_UNVERIFIED. SHA-256 proves byte integrity after intake, not document authenticity, supplier identity, grade match or COA accuracy. No cloud sync or automatic backup.
      </div>
      {error && <div role="alert" className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 text-sm text-rose-200">{error}</div>}
      {success && <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-sm text-emerald-200">{success}</div>}
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className={labelClass}>Canonical ingredient ID *<input className={inputClass} list="supplier-evidence-ingredient-options" value={ingredientId} onChange={e => { const nextId = e.target.value; setIngredientId(nextId); const match = UNIVERSAL_INGREDIENTS.find(item => item.id === nextId); if (match) { setExactIdentity(match.name); setCommercialGradeId(match.id); } }} required maxLength={120} placeholder="Search or enter exact master ingredient ID" /><datalist id="supplier-evidence-ingredient-options">{UNIVERSAL_INGREDIENTS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</datalist></label>
          <label className={labelClass}>Exact ingredient identity *<input className={inputClass} value={exactIdentity} onChange={e => setExactIdentity(e.target.value)} required maxLength={180} /></label>
          <label className={labelClass}>Commercial grade ID *<input className={inputClass} value={commercialGradeId} onChange={e => setCommercialGradeId(e.target.value)} required maxLength={120} placeholder="Exact grade / concentration / form" /></label>
          <label className={labelClass}>Supplier name *<input className={inputClass} value={supplierName} onChange={e => setSupplierName(e.target.value)} required maxLength={160} /></label>
          <label className={labelClass}>Manufacturer name *<input className={inputClass} value={manufacturerName} onChange={e => setManufacturerName(e.target.value)} required maxLength={160} /></label>
          <label className={labelClass}>Manufacturer product code *<input className={inputClass} value={productCode} onChange={e => setProductCode(e.target.value)} required maxLength={120} /></label>
          <label className={labelClass}>Document type *<select className={inputClass} value={documentType} onChange={e => setDocumentType(e.target.value as IngredientEvidenceDocumentType)}><option value="TDS">TDS</option><option value="SDS">SDS</option><option value="COA">COA</option><option value="OTHER">Other</option></select></label>
          <label className={labelClass}>Document number *<input className={inputClass} value={documentNumber} onChange={e => setDocumentNumber(e.target.value)} required maxLength={120} /></label>
          <label className={labelClass}>Revision / version *<input className={inputClass} value={revision} onChange={e => setRevision(e.target.value)} required maxLength={80} /></label>
          <label className={labelClass}>Issue / revision date *<input className={inputClass} type="date" value={issuedAt} onChange={e => setIssuedAt(e.target.value)} required /></label>
          <label className={labelClass}>Lot / batch number {documentType === 'COA' ? '*' : '(COA mandatory)'}<input className={inputClass} value={lotNumber} onChange={e => setLotNumber(e.target.value)} required={documentType === 'COA'} maxLength={120} /></label>
          <label className={labelClass + ' md:col-span-2'}>Original document file * (PDF, PNG, JPEG, TXT, CSV, DOCX; max 20 MB)<input id="supplier-evidence-file" className="mt-2 block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-700 file:px-3 file:py-2 file:text-white" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.docx" required onChange={e => setFile(e.target.files?.[0] || null)} /></label>
        </div>
        <div className="space-y-3 rounded-xl border border-slate-700 p-3">
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-white">Document parameters</h3><button type="button" onClick={() => setParameters(current => [...current, blankParameter()])} className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200">Add parameter</button></div>
          <p className="text-xs text-slate-400">Enter the value exactly as printed, including unit, basis, test method and result type. For a COA, every row must be a measured result.</p>
          {parameters.map((parameter, index) => (
            <div key={index} className="grid grid-cols-1 gap-2 rounded-lg bg-slate-900/70 p-3 md:grid-cols-3">
              <label className={labelClass}>Property<input className={inputClass} value={parameter.property} onChange={e => updateParameter(index, { property: e.target.value })} placeholder="Active matter / pH / viscosity" /></label>
              <label className={labelClass}>Value<input className={inputClass} value={String(parameter.value)} onChange={e => updateParameter(index, { value: e.target.value })} /></label>
              <label className={labelClass}>Unit<input className={inputClass} value={parameter.unit} onChange={e => updateParameter(index, { unit: e.target.value })} placeholder="% / mPa·s / pH" /></label>
              <label className={labelClass}>Basis<input className={inputClass} value={parameter.basis} onChange={e => updateParameter(index, { basis: e.target.value })} placeholder="as supplied / dry basis" /></label>
              <label className={labelClass}>Method ID / standard<input className={inputClass} value={parameter.methodId} onChange={e => updateParameter(index, { methodId: e.target.value })} placeholder="ISO / ASTM / supplier method" /></label>
              <label className={labelClass}>Method revision<input className={inputClass} value={parameter.methodRevision || ''} onChange={e => updateParameter(index, { methodRevision: e.target.value })} /></label>
              <label className={labelClass}>Test conditions<input className={inputClass} value={parameter.testConditions || ''} onChange={e => updateParameter(index, { testConditions: e.target.value })} placeholder="Temperature, concentration, etc." /></label>
              <label className={labelClass}>Result type<select className={inputClass} value={parameter.resultKind} onChange={e => updateParameter(index, { resultKind: e.target.value as IngredientEvidenceParameter['resultKind'] })}><option value="MEASURED_RESULT">Measured result</option><option value="SPECIFICATION_LIMIT">Specification limit</option><option value="TYPICAL_VALUE">Typical value</option></select></label>
              {parameters.length > 1 && <div className="flex items-end"><button type="button" onClick={() => setParameters(current => current.filter((_, i) => i !== index))} className="rounded-lg border border-rose-500/30 px-3 py-2 text-xs text-rose-300">Remove parameter</button></div>}
            </div>
          ))}
        </div>
        <div className="flex justify-end"><button disabled={saving} className="rounded-lg bg-cyan-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving ? 'Saving locally…' : 'Store as unverified evidence'}</button></div>
      </form>
      <div className="space-y-2 border-t border-slate-700 pt-4">
        <h3 className="text-sm font-bold text-white">Local supplier evidence queue ({records.length})</h3>
        {loading ? <p className="text-xs text-slate-400">Loading…</p> : records.length === 0 ? <p className="text-xs text-slate-500">No supplier evidence uploaded yet.</p> : records.map(record => (
          <article key={record.recordId} className="flex flex-col gap-2 rounded-lg border border-slate-700 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white">{record.exactIdentity} · {record.commercialGradeId}</div>
              <div className="mt-1 text-xs text-slate-400">{record.documentType} · {record.documentNumber} · {record.fileName}</div>
              <div className="mt-1 break-all font-mono text-[10px] text-slate-500">SHA-256: {record.sha256}</div>
              <div className="mt-1 text-xs text-amber-300">{record.reviewState} · {record.supplierName} · {record.receivedAt}</div>
            </div>
            <div className="flex shrink-0 gap-2">
              {record.attachment && <button type="button" onClick={() => download(record)} className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200">Download</button>}
              <button type="button" onClick={() => void remove(record.recordId)} className="rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs text-rose-300">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
