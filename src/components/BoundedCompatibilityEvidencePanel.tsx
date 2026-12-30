import React from 'react';
import { buildBoundedCompatibilityEvidence, BoundedCompatibilityEvidenceInput } from '../utils/boundedCompatibilityEvidence';

export function BoundedCompatibilityEvidencePanel({
  ingredients,
  category,
  compatibilityResult
}: BoundedCompatibilityEvidenceInput) {
  const report = buildBoundedCompatibilityEvidence({ ingredients, category, compatibilityResult });
  const statusTone = report.status === 'BLOCKED' ? 'text-rose-700 bg-rose-50 border-rose-200'
    : report.status === 'INSUFFICIENT_DATA' ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-sky-800 bg-sky-50 border-sky-200';
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3" data-testid="bounded-compatibility-evidence-panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">Compatibility evidence & applicability</h4>
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusTone}`}>{report.status} · NOT RELEASE ELIGIBLE</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-slate-100 p-3">
          <div className="text-[10px] font-bold uppercase text-slate-500">Category context</div>
          <div className="mt-1 font-bold text-slate-800">{report.categoryContext}</div>
          <p className="mt-1 text-[10px] text-slate-500">Category context is not ingredient-level applicability approval.</p>
        </div>
        <div className="rounded-xl border border-slate-100 p-3">
          <div className="text-[10px] font-bold uppercase text-slate-500">Ingredient identity</div>
          <div className="mt-1 font-bold text-slate-800">{report.ingredientIdentity}</div>
          <p className="mt-1 text-[10px] text-slate-500">{report.ingredientEvidenceClasses.length} active ingredients classified by supplied evidence class.</p>
        </div>
        <div className="rounded-xl border border-slate-100 p-3">
          <div className="text-[10px] font-bold uppercase text-slate-500">Mechanism rule result</div>
          <div className="mt-1 font-bold text-slate-800">{report.mechanismStatus}</div>
          <p className="mt-1 text-[10px] text-slate-500">{report.mechanismFindings.length} deterministic rule finding(s); not a measured compatibility result.</p>
        </div>
      </div>
      <div className="space-y-1">
        <div className="text-[10px] font-bold uppercase text-slate-500">Ingredient evidence classes</div>
        {report.ingredientEvidenceClasses.length === 0 ? <p className="text-[11px] text-slate-600">No active ingredients to classify.</p> : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-700">
            {report.ingredientEvidenceClasses.map((item, index) => <li key={`${item.ingredient}-${index}`}>{item.ingredient}: <strong>{item.evidenceClass}</strong></li>)}
          </ul>
        )}
      </div>
      {report.missingData.length > 0 && <div className="rounded-lg bg-amber-50 p-3 text-[11px] text-amber-900"><strong>Missing / unresolved data</strong><ul className="list-disc pl-4 mt-1 space-y-1">{report.missingData.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
      <p className="text-[10px] text-slate-600">{report.uncertaintyNote}</p>
      <p className="text-[10px] text-slate-600">Empirical validation: {report.empiricalValidationStatus}. Release eligible: No.</p>
    </section>
  );
}

export default BoundedCompatibilityEvidencePanel;
