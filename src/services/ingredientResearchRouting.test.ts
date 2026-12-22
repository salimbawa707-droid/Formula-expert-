import { IngredientResearchBridge } from './ingredientResearchBridge';
import { db } from '../db/database';
import { IngredientResearchService, MultiSourceResearchResult } from './ingredientResearchService';

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(`ingredientResearchRouting.test failed: ${message}`);
}

async function main(): Promise<void> {
  assert(
    IngredientResearchService.classifyEvidenceSource({ sourceType: 'AI_ESTIMATE' }) === 'AI_UNVERIFIED',
    'AI-discovered source labels must never claim manufacturer-primary evidence'
  );

  const aiDiscoverySource = {
    sourceId: 'gemini-discovery', url: 'https://manufacturer.example/claimed-tds',
    domain: 'manufacturer.example', title: 'Claimed Manufacturer TDS',
    publisher: 'Gemini discovery result', sourceType: 'AI_ESTIMATE' as const,
    reportedSourceType: 'MANUFACTURER_TDS', retrievedAt: new Date().toISOString(),
    extractedParameters: { activeMatter: 90 }, rawContent: 'Active matter 90%'
  };
  assert(
    IngredientResearchService.filterEvidenceEligibleSources([aiDiscoverySource]).length === 0,
    'AI discovery snippets must never enter independent evidence comparison'
  );
  const realManufacturerSource = {
    ...aiDiscoverySource, sourceId: 'real-manufacturer-tds', sourceType: 'MANUFACTURER_TDS' as const,
    reportedSourceType: undefined
  };
  assert(
    IngredientResearchService.filterEvidenceEligibleSources([aiDiscoverySource, realManufacturerSource]).length === 1,
    'only independently classified evidence sources may enter corroboration'
  );

  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'MANUFACTURER_TDS' }) === 'MANUFACTURER_VERIFIED',
    'manufacturer TDS/COA evidence must use the manufacturer-verified label'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'SUPPLIER_TDS' }) === 'SUPPLIER_DOCUMENTED',
    'supplier documents must remain distinct from manufacturer verification'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'BIS' }) === 'STANDARD_METHOD',
    'BIS/recognised standards must be explicitly classified as standard-method evidence'
  );
  assert(
    IngredientResearchService.classifyEvidenceSource({ sourceType: 'ISO_STANDARD' }) === 'INDEPENDENT_REFERENCE' &&
    IngredientResearchService.classifyEvidenceSource({ sourceType: 'ASTM_STANDARD' }) === 'INDEPENDENT_REFERENCE',
    'ISO and ASTM standards must be recognised as independent reference sources'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'ISO_STANDARD' }) === 'STANDARD_METHOD' &&
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'ASTM_STANDARD' }) === 'STANDARD_METHOD',
    'ISO and ASTM test-method sources must use the standard-method label'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'PEER_REVIEWED_PAPER' }) === 'LITERATURE_BACKED',
    'peer-reviewed literature must remain eligible when supplier documents are absent'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'TECHNICAL_REFERENCE' }, 'TYPICAL_RANGE') === 'TYPICAL_RANGE',
    'typical ranges must be labelled as ranges, not verified scalar assays'
  );
  assert(
    IngredientResearchService.classifyEvidenceLabel({ sourceType: 'AI_ESTIMATE' }) === 'AI_ESTIMATE',
    'AI estimates must remain explicitly unverified'
  );
  const independentReferences = IngredientResearchService.filterEvidenceEligibleSources([
    { ...aiDiscoverySource, sourceId: 'bis-standard', sourceType: 'BIS' as const, rawContent: 'Retrieved BIS standard test method' },
    { ...aiDiscoverySource, sourceId: 'iso-standard', sourceType: 'ISO_STANDARD' as const, rawContent: 'Retrieved ISO standard test method' },
    { ...aiDiscoverySource, sourceId: 'astm-standard', sourceType: 'ASTM_STANDARD' as const, rawContent: 'Retrieved ASTM standard test method' },
    { ...aiDiscoverySource, sourceId: 'paper', sourceType: 'PEER_REVIEWED_PAPER' as const, rawContent: 'Retrieved peer-reviewed paper' }
  ]);
  assert(independentReferences.length === 4, 'BIS, ISO, ASTM standards and scientific literature remain research-eligible without supplier TDS/COA');

  const originalIdentityResolver = IngredientResearchService.resolveIdentity;
  let metrologyRegression: MultiSourceResearchResult;
  try {
    IngredientResearchService.resolveIdentity = (() => ({
      ingredient: null, resolvedName: 'Aristo-9', confidence: 'UNRESOLVED'
    })) as typeof IngredientResearchService.resolveIdentity;
    metrologyRegression = await IngredientResearchService.researchMultiSource(
      { ingredientName: 'Aristo-9' },
      'TEST_MODE'
    );
  } finally {
    IngredientResearchService.resolveIdentity = originalIdentityResolver;
  }
  assert(metrologyRegression.sourcesRetrieved.length === 0, 'TEST_MODE must not load synthetic Aristo-9 manufacturer/supplier records');
  assert(metrologyRegression.propertiesExtracted.pH === undefined, 'unverified Aristo-9 pH must remain absent');
  assert(metrologyRegression.propertiesExtracted.activeMatter === undefined, 'unverified Aristo-9 active matter must remain absent');
  assert(metrologyRegression.status === 'INSUFFICIENT_EVIDENCE', 'Aristo-9 without authenticated documents must remain insufficient evidence');
  assert(metrologyRegression.requiresUserApproval, 'Aristo-9 without authenticated documents must require user approval');
  const directKnown = await IngredientResearchService.researchMultiSource({ ingredientName: 'LABSA 90% (Acid Slurry)' }, 'test-key');
  assert(directKnown.notes?.includes('intentionally skipped'), 'direct service call must short-circuit known local ingredient');
  assert(directKnown.sourcesRetrieved.length === 0, 'known local ingredient must not perform web retrieval');
  const directLegacy = await IngredientResearchService.researchIngredient('LABSA 90% (Acid Slurry)', 'test-key');
  assert(directLegacy.requiresUserApproval === false, 'legacy API must return local known ingredient without approval gate');
  assert(directLegacy.parameters.activeMatter === 90, 'legacy API must return local active matter rather than empty research data');

  const directWater = await IngredientResearchService.researchMultiSource({ ingredientName: 'Water' }, 'test-key');
  assert(directWater.notes?.includes('intentionally skipped'), 'generic water must resolve to the standard local carrier without Gemini');
  assert(directWater.sourcesRetrieved.length === 0, 'generic water must not perform web research');
  const waterBridge = await IngredientResearchBridge.resolveForFormula('Water', { apiKey: 'test-key' });
  assert(waterBridge.source === 'LOCAL_LIBRARY', 'formula bridge must resolve generic water from the master catalog');
  assert(waterBridge.ingredient?.id === 'dm-water', 'generic water must map to the canonical demineralized-water record');

  const originalSettingsGet = db.userSettings.get.bind(db.userSettings);
  try {
    const dynamicIngredient = {
      id: 'dynamic-verified-surfactant',
      name: 'Verified Dynamic Surfactant ZX-77',
      activeDefault: 72,
      activeMatterPct: 72,
      activeMatterInputSource: 'SOURCE_BACKED' as const,
      activeMatterEvidenceId: 'supplier-tds-assay-77',
      activeMatterEvidenceUrl: 'https://manufacturer.example/tds-77',
      activeMatterEvidenceSourceType: 'MANUFACTURER_TDS' as const,
      provenance: {
        sourceType: 'OFFICIAL_MANUFACTURER',
        source: 'Manufacturer',
        sourceUrl: 'https://manufacturer.example/tds-77',
        verificationStatus: 'VERIFIED'
      }
    };
    db.userSettings.get = (async (key: string) =>
      key === 'dynamic_ingredients' ? ({ key, value: [dynamicIngredient] } as any) : undefined
    ) as typeof db.userSettings.get;
    const dynamic = await IngredientResearchBridge.resolveForFormula('Verified Dynamic Surfactant ZX-77');
    assert(dynamic.source === 'LOCAL_LIBRARY', 'persisted dynamic ingredient should resolve locally');
    assert(dynamic.ingredient?.activeMatterInputSource === 'SOURCE_BACKED', 'dynamic ingredient lookup must preserve source-backed classification');
    assert(dynamic.ingredient?.activeMatterEvidenceId === 'supplier-tds-assay-77', 'dynamic ingredient lookup must preserve assay evidence identity');
    assert(dynamic.ingredient?.provenance?.verificationStatus === 'VERIFIED', 'dynamic ingredient lookup must preserve verified provenance');
  } finally {
    db.userSettings.get = originalSettingsGet as typeof db.userSettings.get;
  }

  const original = IngredientResearchService.researchMultiSource;
  let researchCalls = 0;

  try {
    IngredientResearchService.researchMultiSource = (async (request) => {
      researchCalls += 1;
      return {
        researchId: 'test-research-1',
        query: request.ingredientName,
        ingredientName: request.ingredientName,
        resolvedName: request.ingredientName,
        confidence: 'HIGH_CONFIDENCE_MATCH',
        status: 'SUCCESS',
        sourcesRetrieved: [{
          sourceId: 'manufacturer-tds-1',
          url: 'https://manufacturer.example/tds',
          domain: 'manufacturer.example',
          title: 'Manufacturer TDS',
          publisher: 'Manufacturer',
          sourceType: 'MANUFACTURER_TDS',
          retrievedAt: new Date().toISOString(),
          extractedParameters: { activeMatter: 72 },
          rawContent: 'Manufacturer TDS'
        }, {
          sourceId: 'iso-ph-method-1',
          url: 'https://standards.example/iso-ph-method',
          domain: 'standards.example',
          title: 'ISO pH test method',
          publisher: 'ISO',
          sourceType: 'ISO_STANDARD',
          retrievedAt: new Date().toISOString(),
          extractedParameters: { pH: 7.5, pHMethod: 'Potentiometric pH method', pHConditions: '25 C aqueous solution' },
          rawContent: 'ISO pH test method potentiometric pH method 25 C aqueous solution pH 7.5'
        }],
        propertiesExtracted: { activeMatter: 72, pH: 7.5 },
        propertyEvidence: {
          activeMatter: { property: 'activeMatter', value: 72, classification: 'SOURCE_REPORTED', sourceHierarchy: 'MANUFACTURER_PRIMARY', calculationReady: false, sdsVsCoaConfusion: false, missingFields: [], notes: [] },
          pH: { property: 'pH', value: 7.5, classification: 'SOURCE_REPORTED', sourceHierarchy: 'INDEPENDENT_REFERENCE', calculationReady: false, sdsVsCoaConfusion: false, missingFields: [], notes: ['Published method/reference; not a lot measurement.'] }
        },
        comparisonReport: [],
        requiresUserApproval: false,
        notes: 'Mocked manufacturer and standard-method research'
      } as MultiSourceResearchResult;
    }) as typeof IngredientResearchService.researchMultiSource;

    const known = await IngredientResearchBridge.resolveForFormula('LABSA 90% (Acid Slurry)', { apiKey: 'test-key' });
    assert(known.source === 'LOCAL_LIBRARY', 'known master-database ingredient must resolve locally');
    assert(known.requiresUserApproval === false, 'known local ingredient should not require research approval');
    assert(researchCalls === 0, 'Gemini research must not be called for a known database ingredient');
    const ambiguousCas = await IngredientResearchBridge.resolveForFormula('27176-87-0', { apiKey: 'test-key' });
    assert(ambiguousCas.source === 'UNRESOLVED', 'shared CAS across local commercial grades must request grade selection');
    assert(ambiguousCas.warning?.includes('multiple local database'), 'ambiguous local CAS must explain grade selection');
    assert(researchCalls === 0, 'ambiguous local CAS must not trigger Gemini research');

    const unknown = await IngredientResearchBridge.resolveForFormula('Unlisted Specialty Surfactant ZX-947', { apiKey: 'test-key' });
    assert(unknown.source === 'WEB_RESEARCH', 'unlisted ingredient must enter the research path');
    assert(researchCalls === 1, 'unlisted ingredient must trigger exactly one research call');
    assert(unknown.ingredient?.activeMatterPct === undefined, 'a trusted source elsewhere in the profile must not certify an active-matter value without property-level assay metadata');
    assert(unknown.ingredient?.propertyEvidence?.pH?.label === 'STANDARD_METHOD', 'standard-method evidence label must survive research-to-formula handoff');
    assert(unknown.ingredient?.propertyEvidence?.pH?.sourceId === 'iso-ph-method-1', 'property evidence must retain its exact supporting source identity');
    assert(unknown.ingredient?.propertyEvidence?.activeMatter?.label === 'MANUFACTURER_VERIFIED', 'manufacturer property evidence label must survive formula handoff');
    assert(unknown.requiresUserApproval, 'unverified active matter must require review');

    const evidenceBase: MultiSourceResearchResult = {
      researchId: 'property-evidence-test', query: 'test', ingredientName: 'Test Surfactant',
      resolvedName: 'Test Surfactant', confidence: 'HIGH_CONFIDENCE_MATCH', status: 'SUCCESS',
      sourcesRetrieved: [{
        sourceId: 'manufacturer', url: 'https://manufacturer.example/tds', domain: 'manufacturer.example',
        title: 'TDS', publisher: 'Manufacturer', sourceType: 'MANUFACTURER_TDS',
        retrievedAt: new Date().toISOString(),
        extractedParameters: {
          activeMatter: 72, activeMatterUnit: '% w/w', activeMatterBasis: 'AS_SUPPLIED',
          activeMatterMethod: 'Two-hour gravimetric oven assay', activeMatterConditions: '105 C to constant mass',
          grade: 'Test Surfactant standard grade'
        }, rawContent: 'Test Surfactant standard grade active matter 72 % w/w AS_SUPPLIED Two-hour gravimetric oven assay 105 C to constant mass'
      }],
      propertiesExtracted: { activeMatter: 72 }, comparisonReport: [], requiresUserApproval: false
    };
    assert(IngredientResearchBridge.hasCalculationGradeEvidence(evidenceBase), 'exact property value with manufacturer TDS metrology must pass');
    assert(!IngredientResearchBridge.hasCalculationGradeEvidence({ ...evidenceBase, propertiesExtracted: { activeMatter: 70 } }), 'different extracted value must fail property-level evidence');
    assert(!IngredientResearchBridge.hasCalculationGradeEvidence(evidenceBase, 'LABSA 90%'), 'requested commercial grade must match source grade');
    assert(!IngredientResearchBridge.hasCalculationGradeEvidence({
      ...evidenceBase,
      sourcesRetrieved: [{ ...evidenceBase.sourcesRetrieved[0], sourceType: 'TECHNICAL_REFERENCE' }]
    }), 'non-manufacturer technical reference cannot certify calculation-grade active matter');
    assert(unknown.ingredient?.identityType === undefined, 'unknown chemical identity must not be guessed as UVCB');
  } finally {
    IngredientResearchService.researchMultiSource = original;
  }

  console.log('ingredientResearchRouting.test: PASS');
}

void main();
