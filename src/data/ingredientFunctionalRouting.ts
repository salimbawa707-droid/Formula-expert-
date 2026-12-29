import { UNIVERSAL_INGREDIENTS } from './universalIngredientLibrary.ts';

export type FunctionalRoutingClass = 'ANIONIC' | 'AMPHOTERIC' | 'NONIONIC' | 'BLOCKED';
export type FunctionalRole =
  | 'PRIMARY_ANIONIC_SURFACTANT'
  | 'AMINE_OXIDE_SURFACTANT'
  | 'ZWITTERIONIC_BETAINE'
  | 'NONIONIC_APG'
  | 'NONIONIC_ALKANOLAMIDE'
  | 'POLYMERIC_DISPERSANT'
  | 'IDENTITY_UNRESOLVED';
export type ChargeBehavior =
  | 'FIXED_ANIONIC'
  | 'PH_DEPENDENT_ANIONIC'
  | 'ZWITTERIONIC'
  | 'PH_DEPENDENT_AMINE_OXIDE'
  | 'NEUTRAL_NONIONIC'
  | 'UNRESOLVED';

export interface FunctionalRoutingDecision {
  ingredientIds: string[];
  expectedCategory: string;
  expectedInci: string;
  routingClass: FunctionalRoutingClass;
  role: FunctionalRole;
  chargeBehavior: ChargeBehavior;
  activeMatterEligible: boolean;
  hlbEligible: boolean;
  pureComponentCmcEligible: boolean;
  identityScope: string;
  sourceUrls: string[];
  caveats: string[];
}

export interface SurfactantSystemSummary {
  label: string;
  hasUnresolvedIdentity: boolean;
  hasConditionalAmineOxide: boolean;
  classes: Array<'ANIONIC' | 'AMPHOTERIC' | 'NONIONIC'>;
}

const DECISIONS: FunctionalRoutingDecision[] = [
  {
    ingredientIds: ['cmc-technical', 'cmc-technical-tech', 'cmc-technical-pure', 'cmc-technical-sol'],
    expectedCategory: 'Polymer & Thickener', expectedInci: 'Cellulose Gum',
    routingClass: 'ANIONIC', role: 'POLYMERIC_DISPERSANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 9004-32-4 and INCI Cellulose Gum support sodium carboxymethyl cellulose identity at polymer-family level; they do not establish the commercial CMC grade, degree of substitution, viscosity class, solids or lot assay.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/Cellulose-gum', 'https://www.fao.org/3/i2351e/i2351e.pdf', 'https://www.environex.net.au/wp-content/uploads/2016/04/CMC.pdf'],
    caveats: ['CMC is an anionic polymeric soil anti-redeposition/dispersing agent, not a primary detergent surfactant; never count polymer mass as surfactant active matter.', 'Do not assign HLB or pure-component surfactant CMC to CMC.', 'Degree of substitution and viscosity must be supported by exact-grade TDS and matching-lot CoA with full viscosity test conditions.', 'Catalog powder activeDefault 100 and solution activeDefault 50 are unverified defaults, not assay or polymer-solids evidence; solution composition and solids remain unknown.']
  },
  {
    ingredientIds: ['sls-needles', 'sls-30', 'sls-needles-tech', 'sls-needles-pure', 'sls-needles-sol', 'sls-30-tech', 'sls-30-pure', 'sls-30-sol'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium Lauryl Sulfate',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: true, hlbEligible: true, pureComponentCmcEligible: true,
    identityScope: 'CAS 151-21-3 supports sodium dodecyl sulfate chemical identity, not needle/paste/solution grade, assay or lot.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/3423265', 'https://echa.europa.eu/substance-information/-/substanceinfo/100.005.263'],
    caveats: ['Davies-scale catalog HLB is a screening reference, not a supplier-grade measured property.', 'Supplier TDS and matching lot CoA are still required for grade assay.', 'Pure-component CMC is not transferable to unidentified blends or UVCBs.']
  },
  {
    ingredientIds: ['sles-70', 'sles-28'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium Laureth Sulfate',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: true, hlbEligible: true, pureComponentCmcEligible: false,
    identityScope: 'INCI and CAS 68585-34-2 identify the sodium laureth sulfate commercial surfactant family; the 70% paste and 28% liquid are distinct supplied grades, not one assay.',
    sourceUrls: ['https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=448&lang=eng&wbdisable=true', 'https://pubchem.ncbi.nlm.nih.gov/compound/23665884'],
    caveats: ['Davies HLB 40 is a screening-model value only, not a supplier-grade measured property.', 'Public chemical identity does not verify either catalog grade concentration, EO distribution, residual 1,4-dioxane or lot assay.', 'Do not assign pure-molecule CMC to commercial ethoxylate distributions.']
  },
  {
    ingredientIds: ['sarcosinate-30'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium Lauroyl Sarcosinate',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'PH_DEPENDENT_ANIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 137-16-6 and PubChem identity support sodium N-lauroylsarcosinate. The catalog 30% liquid remains a commercial solution, not pure sodium lauroylsarcosinate.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/23668817', 'https://pubchem.ncbi.nlm.nih.gov/substance/134973572', 'https://academic.oup.com/chromsci/article/63/7/bmaf044/8219104'],
    caveats: ['The N-lauroylsarcosinate carboxylate has a reported pKa of about 3.6; literature describes it as negatively charged above about pH 5.5. The current pH >= 6.0 routing threshold is a conservative screening boundary, not a continuous speciation calculation.', 'Catalog 30% activeDefault is not supplier assay or lot CoA.', 'Do not transfer pure-component CMC or catalog HLB without validated method and exact grade evidence.', 'CIR cautions against nitrosating systems for cosmetic-use contexts; review applicable home-care regulatory requirements separately.']
  },
  {
    ingredientIds: ['sas-60'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium C14-17 Sec-Alkyl Sulfonate',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'KCIA pairs the C14-17 secondary alkyl sulfonate INCI with CAS 68037-49-0; ECHA describes that CAS broadly as C10-18 alkane sodium salts. FDA GSRS separately maps the named C14-17 alkyl sec sulfonate 30 / Hostapur SAS 30 mixture to CAS 97489-15-1. The CAS assignment for the catalog SAS-60 variants therefore remains source-conflicted and unresolved.',
    sourceUrls: ['https://echa.europa.eu/substance-information/-/substanceinfo/100.061.994','https://kcia.or.kr/cid/search/ingd_view.php?no=18412','https://www.industrialchemicals.gov.au/sites/default/files/Secondary%20alkane%20sulfonates%20%28SAS%29_Human%20health%20tier%20II%20assessment.pdf','https://precision.fda.gov/ginas/app/ui/substances/A14OB1S7O2'],
    caveats: ['The catalog 60% grade is not verified by supplier TDS or lot CoA.', 'Do not silently replace CAS 68037-49-0 with 97489-15-1: KCIA supports the former for the INCI label while FDA GSRS supports the latter for a named 30% mixture and Hostapur SAS 30; exact SAS-60 product identity requires manufacturer documentation.', 'CAS 68037-49-0 has broad C10-18 registry scope; do not infer exact C14-17 chain distribution from CAS alone.', 'Catalog HLB 13.0 and pure-component CMC are not supported for this UVCB mixture.']
  },
  {
    ingredientIds: ['cdea-85'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Cocamide DEA',
    routingClass: 'NONIONIC', role: 'NONIONIC_ALKANOLAMIDE', chargeBehavior: 'NEUTRAL_NONIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 68603-42-9 and INCI support the coconut fatty-acid diethanolamide family; this is a fatty-chain mixture, not a single pure molecular species.',
    sourceUrls: ['https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=3341&wbdisable=true', 'https://www.industrialchemicals.gov.au/sites/default/files/Common%20skin%20sensitisers.pdf'],
    caveats: ['85% is a catalog grade claim, not a supplier assay or matching lot CoA.', 'Supplier evidence should specify free DEA/secondary amine, nitrosamine and residual specifications.', 'Avoid N-nitrosating systems; public topical-use restrictions are not a substitute for jurisdiction-specific home-care regulatory review.', 'Catalog HLB and pure-component CMC are not grade-verified.']
  },
  {
    ingredientIds: ['cmea-90'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Cocamide MEA',
    routingClass: 'NONIONIC', role: 'NONIONIC_ALKANOLAMIDE', chargeBehavior: 'NEUTRAL_NONIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 68140-00-1 and INCI support coconut fatty-acid monoethanolamide; authoritative assessment describes it as a C8-18 UVCB mixture.',
    sourceUrls: ['https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=3342', 'https://www.canada.ca/en/environment-climate-change/services/evaluating-existing-substances/assessment-alkanolamines-fatty-alkanolamides-group.html', 'https://journals.sagepub.com/doi/abs/10.1177/1091581815586599'],
    caveats: ['90% is a catalog grade claim, not a supplier assay or matching lot CoA.', 'Supplier evidence should define free MEA/secondary amine and nitrosamine-related impurities.', 'Avoid N-nitrosating systems and aerosolization as applicable to the source restrictions and local product category.', 'Catalog HLB and pure-component CMC are not grade-verified.']
  },
  {
    ingredientIds: ['aos-38', 'aos-92'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium C14-16 Olefin Sulfonate',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 68439-57-6 and INCI identify the sodium C14-16 olefin sulfonate UVCB family: a mixture of alkene sulfonates and hydroxyalkane sulfonates, not one discrete pure molecule.',
    sourceUrls: ['https://www.canada.ca/en/environment-climate-change/services/evaluating-existing-substances/screening-assessment-alkyl-sulfatesa-olefin-sulfonate-group-chemical-abstracts-service-registry-numbers-139.html', 'https://precision.fda.gov/uniisearch/srs/unii/O9W3D3YF5U', 'https://echa.europa.eu/es/substance-information/-/substanceinfo/100.158.197'],
    caveats: ['38% liquid and 92% powder are separate catalog commercial grade claims; supplier TDS and matching lot CoA are not provided.', 'Do not transfer pure-molecule CMC to the UVCB distribution.', 'Catalog HLB 12.0 is not a supported Davies-scale value for this UVCB and is blocked.', 'AOS composition includes sulfonate/hydroxyalkane distribution and possible sulfate/salt/water fractions; actual assay and impurities require supplier evidence.']
  },
  {
    ingredientIds: ['capb-30-uni', 'capb-45'],
    expectedCategory: 'Amphoteric Surfactant', expectedInci: 'Cocamidopropyl Betaine',
    routingClass: 'AMPHOTERIC', role: 'ZWITTERIONIC_BETAINE', chargeBehavior: 'ZWITTERIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 61789-40-0 and INCI support the cocamidopropyl betaine family; coconut fatty-acyl distribution makes the commercial ingredient a mixture, not a single pure chain species.',
    sourceUrls: ['https://journals.sagepub.com/doi/full/10.1177/1091581812447202', 'https://pubchem.ncbi.nlm.nih.gov/substance/135610782'],
    caveats: ['30% and 45% are catalog grade labels only until supplier TDS and lot CoA are verified.', 'Do not transfer pure-component CMC or unverified HLB to commercial CAPB blends.', 'Free amidoamine, DMAPA and residuals require grade-specific documentation.']
  },
  {
    ingredientIds: ['lauryl-amine-oxide', 'lauryl-amine-oxide-tech', 'lauryl-amine-oxide-pure', 'lauryl-amine-oxide-sol'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Lauramine Oxide',
    routingClass: 'AMPHOTERIC', role: 'AMINE_OXIDE_SURFACTANT', chargeBehavior: 'PH_DEPENDENT_AMINE_OXIDE',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 1643-20-5 supports Lauramine Oxide family identity. Manufacturer TDS describes the material as nonionic/cationic depending on pH; this is not a conventional zwitterionic betaine.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/15433', 'https://www.kaochemicals-eu.com/uploads/docs/6/y/k/mja-tds-eng-v2-oxidet-dm-20.pdf?download=1'],
    caveats: ['Do not describe amine oxide as a fixed amphoteric/zwitterionic charge across pH.', 'Kao OXIDET DM-20 TDS is a different named commercial grade and is reference evidence only, not evidence for the user supplier grade.', 'Do not use pure C12 DDAO CMC for unspecified C12-14 commercial blend.']
  },
  {
    ingredientIds: ['apg-0810', 'apg-0810-tech', 'apg-0810-pure', 'apg-0810-sol'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Caprylyl/Capryl Glucoside',
    routingClass: 'NONIONIC', role: 'NONIONIC_APG', chargeBehavior: 'NEUTRAL_NONIONIC',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'Caprylyl/Capryl Glucoside / C8-C10 alkyl polyglucoside family identity is supported by INCI and CAS 68515-73-1. This does not establish the exact commercial manufacturer, alkyl-chain distribution, average degree of polymerization, residual free alcohol, ash, solids/active matter, pH method or matching-lot assay for these four catalog variants.',
    sourceUrls: ['https://www.dow.com/en-us/pdp.triton-cg-50-surfactant.120754z.html', 'https://www.rongzecn.com/Surfactant/359.html', 'https://pt.ecotransfar.com/uploads/file/20251223/alkyl-glucoside-apg0810-tds.pdf', 'https://www.brenntag.com/en-de/products/product-ranges/cosvivet/apg-ccgrange/'],
    caveats: ['APG 0810 is a nonionic alkyl polyglucoside surfactant family, generally described as C8-C10 caprylyl/capryl glucoside. Supplier grades differ in carbon-chain distribution, glucoside distribution/degree of polymerization, residual fatty alcohol, solids, viscosity and pH; same CAS/INCI is not proof of interchangeable product grade.', 'Catalog activeDefault 50 for the first three IDs and 25 for the solution ID is not verified matching-lot active matter. Supplier comparator products commonly specify around 50% or higher solids, but total solids and surfactant active matter are not automatically identical without the exact grade assay definition.', 'Catalog HLB 13.0 is not supplier-verified. Do not treat a generic calculated or catalog HLB as a measured grade-specific property.', 'Do not assign a pure-component CMC to the polydisperse commercial APG mixture from a different supplier grade. A CMC value such as Dow TRITON CG-50 typical 870 ppm at 25°C belongs to that named product and its test basis only; it is not transferable to these catalog records.', 'Supplier specifications are method- and grade-dependent: public APG0810 examples report solids around 50%, pH 11.5-12.5, and widely differing viscosity values/methods. Do not combine those values into one synthetic specification or claim they apply to the catalog grade.', 'BASF Plantacare 818 UP is a C8-C16 Coco-Glucoside product with 51-53% active matter, not an exact C8-C10 APG 0810 reference; it is contextual APG-family evidence only.', 'No matching supplier TDS/SDS/CoA, independent assay, detergent compatibility, dose-response, foam/rinse performance, cloud point, storage stability or finished-formula approval is established for the four catalog records.']
  },
  {
    ingredientIds: ['apg-1214'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Lauryl Glucoside',
    routingClass: 'NONIONIC', role: 'NONIONIC_APG', chargeBehavior: 'NEUTRAL_NONIONIC',
    activeMatterEligible: true, hlbEligible: true, pureComponentCmcEligible: false,
    identityScope: 'INCI supports the alkyl glucoside nonionic family, but PubChem aggregates multiple CAS identifiers for Lauryl Glucoside; exact catalog CAS 110615-47-9 and commercial C12-C14 APG composition are not uniquely reconciled.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/10893439', 'https://pubchem.ncbi.nlm.nih.gov/compound/Lauryl-Glucoside'],
    caveats: ['Nonionic family routing is supported by INCI; exact CAS-to-commercial-grade crosswalk remains unresolved.', 'Catalog HLB 12.5 is a screening estimate only; catalog 50% activeDefault and HLB are not supplier-verified.', 'Do not use pure dodecyl glucoside constants for a C12-C14 oligoglucoside commercial blend.']
  },
  {
    ingredientIds: ['lignosulfonate-na'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Sodium Lignosulfonate',
    routingClass: 'ANIONIC', role: 'POLYMERIC_DISPERSANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'Public industrial references support sodium lignosulfonate as a lignin-derived anionic dispersant/binder family, not conventional primary detergent surfactant active.',
    sourceUrls: ['https://www.lignincorp.com/products/sodium-lignosulfonate/'],
    caveats: ['Anionic charge can matter in polymer/cationic interaction screening, but do not count it as primary surfactant active.', 'Catalog activeDefault and HLB are not supplier-verified.', 'No detergent dose/performance claim is established.']
  },
  {
    ingredientIds: ['labsa-90', 'labsa-96'],
    expectedCategory: 'Anionic Surfactant', expectedInci: 'Dodecylbenzene Sulfonic Acid',
    routingClass: 'ANIONIC', role: 'PRIMARY_ANIONIC_SURFACTANT', chargeBehavior: 'FIXED_ANIONIC',
    activeMatterEligible: true, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'Exact catalog CAS 27176-87-0 and INCI Dodecylbenzene Sulfonic Acid crosswalk to the SSOT LABSA identity. The sulfonic-acid group is a strong acid (read-across pKa about -1.34); in aqueous formulation conditions the LAS species is effectively ionized. Acid-form LABSA still contributes acid load and requires neutralization stoichiometry/pH control, but its surfactant charge must not be gated by an arbitrary pH >= 6 threshold.',
    sourceUrls: ['https://echa.europa.eu/substance-information/-/substanceinfo/100.043.885', 'https://pubchem.ncbi.nlm.nih.gov/compound/27176-87-0', 'https://www.industrialchemicals.gov.au/sites/default/files/2022-01/EVA00065%20-%20Evaluation%20statement%20-%2014%20January%202022%20%5B1803%20KB%5D.pdf', 'https://downloads.regulations.gov/EPA-HQ-OPP-2013-0097-0005/content.pdf'],
    caveats: ['LABSA 90% and 96% are separate commercial grade labels; neither is supplier/lot verified by this identity route.', 'Active-matter input must come from the actual grade assay; this route does not certify the catalog default.', 'Do not assign pure-component CMC or supplier-grade HLB from this identity mapping.', 'The acid precursor still requires neutralization-equivalent and finished-formula pH control; strong-acid dissociation does not certify final-product compatibility or performance.']
  },
  {
    ingredientIds: ['tallow-amine-oxide'],
    expectedCategory: 'Polymer & Thickener', expectedInci: 'PEG-2 Tallow Amine',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'Catalog display name/function conflicts with INCI and CAS family; exact product identity is unresolved.',
    sourceUrls: [],
    caveats: ['Block formula recommendation, compatibility and property-model routing until exact manufacturer product code and composition are reconciled.']
  },

  {
    ingredientIds: ['sodium-amphoacetate-40', 'sodium-amphoacetate-40-tech', 'sodium-amphoacetate-40-pure', 'sodium-amphoacetate-40-sol'],
    expectedCategory: 'Amphoteric Surfactant', expectedInci: 'Sodium Cocoamphoacetate',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'Catalog CAS 68604-71-7 conflicts with the catalog INCI Sodium Cocoamphoacetate: the EU Cosmetics ingredient inventory identifies CAS 68604-71-7 as Disodium Cocoamphodipropionate, while authoritative ingredient references list Sodium Cocoamphoacetate under other CAS identifiers. Exact supplier identity must be resolved before routing.',
    sourceUrls: ['https://eur-lex.europa.eu/eli/dec/2006/257/oj/eng', 'https://webprod.hc-sc.gc.ca/nhpid-bdipsn/ingredReq?id=12454', 'https://www.cir-safety.org/sites/default/files/SLR_amphoacetates_032023.pdf', 'https://precision.fda.gov/uniisearch/srs/unii/W7Q5E87674'],
    caveats: ['Do not silently replace CAS 68604-71-7 with one of the alternative Sodium Cocoamphoacetate CAS numbers; obtain exact manufacturer/product-code evidence first.', 'Block active-matter, HLB, CMC, compatibility and formula recommendation consumers for all four catalog variants.', 'Catalog 40% activeDefault and HLB 13.0 are not supplier or lot assay evidence.']
  },
  {
    ingredientIds: ['disodium-amphodiacetate', 'disodium-amphodiacetate-tech', 'disodium-amphodiacetate-pure', 'disodium-amphodiacetate-sol'],
    expectedCategory: 'Amphoteric Surfactant', expectedInci: 'Disodium Cocoamphodiacetate',
    routingClass: 'AMPHOTERIC', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 68650-39-5 and INCI Disodium Cocoamphodiacetate are supported at substance/family level by ECHA, FDA GSRS and the EU Cosmetics ingredient inventory. The catalog commercial 38% grade and lot identity remain unverified.',
    sourceUrls: ['https://echa.europa.eu/substance-information/-/substanceinfo/100.065.474', 'https://precision.fda.gov/uniisearch/srs/unii/18L9G3U51M', 'https://eur-lex.europa.eu/eli/dec/2006/257/oj/eng'],
    caveats: ['Family identity support does not verify any catalog supplier, product code, 38% active matter, carrier or lot assay.', 'Keep active-matter, HLB and pure-component CMC model use blocked until grade evidence is attached.', 'Amphoteric family routing does not establish finished-formula compatibility or performance.']
  },

  {
    ingredientIds: ['amino-silicone-emulsion'],
    expectedCategory: 'Additive & Performance', expectedInci: 'Amodimethicone',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 71750-79-3 is associated with an amino-functional siloxane substance within the Amodimethicone family; commercial amino-silicone emulsions may contain multiple silicone constituents, water and other formulation components. Catalog 35% activeDefault is not verified.',
    sourceUrls: ['https://echa.europa.eu/fr/substance-information/-/substanceinfo/100.118.095', 'https://www.siltech.com/wp-content/uploads/2024/05/TD-6061-Siltech-E-2145-35.pdf'],
    caveats: ['Do not count this fabric-care conditioning emulsion as an anionic, amphoteric or nonionic detergent surfactant.', 'Block active-matter, HLB and pure-component CMC calculations; obtain exact supplier INCI/composition, TDS, SDS and lot CoA before any concentration-based model use.', 'Applicability is limited to validated fabric-care/conditioning formulations; no automatic laundry detergent or dishwash applicability.']
  },
  {
    ingredientIds: ['hcl-33-uni'],
    expectedCategory: 'Acid & Descaler', expectedInci: 'Hydrochloric Acid',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 7647-01-0 supports hydrogen chloride/hydrochloric acid chemical identity only. It does not establish that the catalog material is a 33% aqueous solution, nor its assay, density, inhibitor package or lot composition.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/7647-01-0', 'https://cdxapps.epa.gov/oms-substance-registry-services/substance-details/152231'],
    caveats: ['Catalog activeDefault 33 is not supplier assay evidence and must not be used as a verified concentration.', 'Block quantitative acid-equivalent, density-based dosing and pH/neutralization predictions until matching supplier TDS/SDS and lot CoA establish assay and density.', 'Not a surfactant: never include in detergent active surfactant totals, HLB or CMC models; restrict to acid/descaler product pathways with compatibility and corrosion safeguards.']
  },
  {
    ingredientIds: ['sodium-chloride-uni', 'sodium-chloride-uni-tech', 'sodium-chloride-uni-pure', 'sodium-chloride-uni-sol'],
    expectedCategory: 'Additive & Performance', expectedInci: 'Sodium Chloride',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 7647-14-5 and INCI Sodium Chloride support sodium chloride chemical identity. They do not establish vacuum-salt status, technical/high-purity grade, moisture/impurity limits, or the composition and concentration of the catalog custom solution variant.',
    sourceUrls: ['https://pubchem.ncbi.nlm.nih.gov/compound/sea-salt', 'https://echa.europa.eu/substance-information/-/substanceinfo/100.028.726'],
    caveats: ['All four variants remain blocked for grade-specific dosing until supplier specification and lot CoA are available; the solution variant additionally requires verified concentration and density.', 'Sodium chloride is an electrolyte/viscosity modifier, not a surfactant: exclude it from active surfactant %, HLB and pure-component CMC calculations.', 'Do not assume universal applicability or monotonic thickening; validate salt-curve response, phase stability and compatibility for each surfactant system and finished formula.']
  },

  {
    ingredientIds: ['opacifier-emulsion-30', 'opacifier-emulsion-30-tech', 'opacifier-emulsion-30-pure', 'opacifier-emulsion-30-sol'],
    expectedCategory: 'Additive & Performance', expectedInci: 'Styrene/Acrylates Copolymer',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 9010-92-8 is associated in public references with Styrene/Acrylates Copolymer, Sodium Styrene/Acrylates Copolymer and Styrene-Methacrylic Acid Copolymer descriptions. CIR explicitly describes the sodium styrene/acrylates form as a sodium salt and the non-sodium form as a styrene/acrylic-or-methacrylic acid/simple-ester copolymer. CAS alone therefore does not resolve the exact polymer/counterion composition or the commercial aqueous dispersion.',
    sourceUrls: ['https://www.cir-safety.org/sites/default/files/styren092014final.pdf', 'https://hfpappexternal.fda.gov/scripts/fdcc/index.cfm?id=STYRENEMETHACRYLICACIDCOPOLYMER&set=indirectadditives', 'https://pubchem.ncbi.nlm.nih.gov/compound/Styrene_Acrylates-Copolymer'],
    caveats: ['Catalog description identifies a milky-white polymeric opacifier emulsion; it is not established as a primary detergent surfactant and must not contribute to surfactant active matter.', 'CAS 9010-92-8 alone does not distinguish acid-form, sodium-salt or styrene-methacrylic-acid descriptions across public records; require supplier composition, monomer identity, counterion/neutralization state and product code.', 'Catalog activeDefault 30 for powder-like variants and 15 for custom solution is unverified; it is not proof of polymer solids, nonvolatile content or lot assay.', 'HLB and pure-component surfactant CMC are not applicable/assigned to this polymeric opacifier; do not infer them from the catalog.', 'Obtain exact-grade TDS, SDS, matching-lot CoA, solids/nonvolatile method, pH, particle size, residual monomers, preservative package and storage limits before compatibility or dose modelling.', 'No laundry or dishwash compatibility, foam, cleaning, fabric safety, hard-water tolerance, stability or formula approval is established.']
  },
  {
    ingredientIds: ['cellulase-liquid', 'cellulase-liquid-tech', 'cellulase-liquid-pure', 'cellulase-liquid-sol'],
    expectedCategory: 'Enzymes', expectedInci: 'Cellulase',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 9012-54-8 and EC 3.2.1.4 identify the cellulase / endo-(1→4)-β-D-glucanase activity family. Cellulase preparations may contain multiple enzyme activities and are produced from different organisms; CAS/INCI do not identify a unique protein sequence, source organism, enzyme blend, liquid carrier, stabilizer or declared activity basis. Exact supplier product identity and activity specification remain unresolved.',
    sourceUrls: ['https://www.oiv.int/de/node/1718/download/pdf', 'https://www.tga.gov.au/resources/resources/compositional-guidelines/cellulase', 'https://echa.europa.eu/substance-information/-/substanceinfo/100.029.746', 'https://www.merckmillipore.com/IN/en/product/SIGMA/C8546', 'https://www.enzymebio.net/detergent-enzymes-detzyme.html'],
    caveats: ['Catalog name includes Carezyme but no manufacturer authorization, exact product code, current TDS/SDS or supplier statement was verified; do not assume the catalog record is an authentic Carezyme grade.', 'Catalog activeDefault 100 for three variants and 50 for the solution are not cellulase activity units, enzyme protein assay, total solids, or lot-specific potency. Enzyme dosing must be activity-based with method and unit definition.', 'Cellulase is an enzyme activity family (EC 3.2.1.4), not one universal pure molecular species. Organism/source, enzyme sequence/isoenzyme profile, accessory enzyme activities and fermentation-derived constituents can differ.', 'Activity units from different assays are not interchangeable. The OIV method uses a specified CMC substrate, pH 4.2 acetate buffer and 40°C incubation; supplier EBU/CU/CMCU/ECU units require their own exact definitions and test conditions.', 'Enzyme is not a primary surfactant; do not count its mass or protein content as surfactant active matter. HLB and pure-component surfactant CMC are not applicable.', 'No detergent pH/temperature operating window, protease compatibility, surfactant/builder tolerance, shelf stability, fabric anti-pilling effect, color-care benefit, cleaning gain, dose or finished-formula approval is established for these catalog variants.', 'Enzyme preparations can present respiratory sensitization hazards; use the exact supplier SDS and avoid aerosol/mist generation. Sigma cellulase example carries H334 / Resp. Sens. 1; this is a comparator hazard, not a substitute for the unidentified grade SDS.']
  },
  {
    ingredientIds: ['protease-liquid', 'protease-liquid-tech', 'protease-liquid-pure', 'protease-liquid-sol'],
    expectedCategory: 'Enzymes', expectedInci: 'Subtilisin',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'CAS 9014-01-1 and EC 3.4.21.62 support the subtilisin serine-endopeptidase family identity. The catalog name combines Savinase / Alcalase, which are commercial product-family names and do not establish one identical strain, enzyme sequence/variant, fermentation process, formulation, activity unit, stabilizer system or lot potency. Subtilisins occur across Bacillus species and commercial enzyme preparations differ by source and grade.',
    sourceUrls: ['https://www.brenda-enzymes.org/enzyme.php?ecno=3.4.21.62', 'https://www.fda.gov/media/107462/download', 'https://www.merckmillipore.com/IN/en/product/sigma/p8038', 'https://www.sigmaaldrich.cn/deepweb/assets/sigmaaldrich/product/documents/122/381/p5459pis.pdf', 'https://www.cdc.gov/niosh/npg/npgd0572.html', 'https://www.osha.gov/chemicaldata/257'],
    caveats: ['Catalog activeDefault 100 for standard/technical/pure and 50 for solution is not protease activity, enzyme protein assay, total solids or matching-lot potency.', 'Savinase and Alcalase must not be treated as interchangeable product grades solely because both are associated with subtilisin / EC 3.4.21.62; exact producer, strain, enzyme variant, formulation and activity specification are unresolved.', 'Published supplier comparators show substantial grade and assay variation: Sigma/Merck Bacillus licheniformis preparations list 7–14 or 7–15 units/mg solid, while a separate P5459 sheet defines casein hydrolysis in a different unit system and a 50% glycerol formulation. These figures are product-specific and cannot be transferred or converted without method equivalence.', 'Activity units such as supplier proprietary units, casein units, Kunitz units and other protease units are not interchangeable unless substrate, pH, temperature, reaction time, calibration and unit definition are equivalent.', 'Subtilisin is a proteolytic enzyme, not a primary surfactant. Never count enzyme mass or protein mass as LAS/SLES/AOS/APG/CAPB surfactant active matter. HLB and pure-component surfactant CMC are not applicable.', 'No exact detergent-grade enzyme activity, pH/temperature operating window, dose, alkaline stability, surfactant/builder compatibility, protease-preservative compatibility, shelf life, stain removal gain or finished-formula approval is established for these catalog variants.', 'Protease enzymes can cause respiratory sensitization and asthma following inhalation exposure. NIOSH identifies inhalation exposure and respiratory sensitization symptoms for subtilisins; exact handling controls and classification must be taken from the exact supplier SDS. Avoid aerosols/mists and enzyme dust.']
  },

  {
    ingredientIds: ['np-10', 'np-10-tech', 'np-10-pure', 'np-10-sol'],
    expectedCategory: 'Nonionic Surfactant', expectedInci: 'Nonoxynol-10',
    routingClass: 'BLOCKED', role: 'IDENTITY_UNRESOLVED', chargeBehavior: 'UNRESOLVED',
    activeMatterEligible: false, hlbEligible: false, pureComponentCmcEligible: false,
    identityScope: 'The catalog name describes nonylphenol ethoxylate with an average of about 10 EO units (Nonoxynol-10). CAS 9016-45-9 is a broad nonylphenol-ethoxylate identity and does not by itself establish the ethoxylation distribution, isomer/branching profile, exact supplier grade, formulation or lot assay. The catalog 10EO label is not independently verified.',
    sourceUrls: ['https://www.cir-safety.org/sites/default/files/nonoxy092015tent.pdf', 'https://echa.europa.eu/en/substances-restricted-under-reach/-/dislist/details/0b0236e180a8d772', 'https://www.epa.gov/assessing-and-managing-chemicals-under-tsca/risk-management-nonylphenol-and-nonylphenol-ethoxylates', 'https://www.matangiindustries.com/products/nonyl-phenol-ethoxylate-10/'],
    caveats: ['Nonoxynol-10 is a nonionic alkylphenol ethoxylate surfactant family descriptor; CIR describes the average ethoxylation number as 10. Generic CAS 9016-45-9 is also used across nonylphenol ethoxylate records and does not independently prove an average of exactly 10 EO units or a particular branched/linear isomer distribution.', 'The four catalog variants share CAS/INCI and 10EO labels but no exact manufacturer, product code, supplier TDS/SDS or matching-lot CoA was verified. Catalog activeDefault 100 for three records and 50 for solution is not verified active matter, nonvolatile content or lot assay.', 'Catalog HLB 13.3 is not supplier-verified. It is at best a theoretical screening estimate from an assumed average 10EO composition; ethoxylate distribution, alkylphenol isomer profile and commercial composition prevent treating it as a measured grade property.', 'Do not use pure-component CMC for the commercial ethoxylate distribution without an exact grade and validated method. Keep active-matter, HLB and CMC model use blocked until matching supplier evidence is attached.', 'NPEs are nonionic surfactants, but identity-family support does not establish detergent performance, dose, cloud point, low-temperature clarity, electrolyte tolerance, hard-water behaviour, foam, rinsing or compatibility in a specific formula.', 'US EPA identifies NPEs as highly toxic to aquatic organisms and notes environmental degradation to nonylphenol, which is more persistent and highly toxic to aquatic life. Do not support eco-friendly, readily biodegradable, low aquatic toxicity or environmentally benign claims from this identity.', 'EU REACH Annex XVII Entry 46 restricts NPEs at or above 0.1% by weight in mixtures for domestic cleaning and several other uses; this is an EU market restriction, not a statement of Indian law. Entry 46a separately restricts NPE in washable textile articles at or above 0.01% by article weight. Check current destination-market rules before export or textile-use claims.', 'A public supplier webpage shows a nomenclature/specification inconsistency between NPE-3/triethoxylated description and Nonoxynol-10 INCI; do not treat that page as proof of an exact NP-10 grade. Obtain a corrected signed TDS and matching lot CoA.', 'No supplier-grade verification, independent assay, detergent compatibility, dose-response, finished-product stability, aquatic biodegradation/toxicity testing or formula approval is established.']
  },
];

export function getFunctionalRoutingDecisions(): FunctionalRoutingDecision[] {
  return DECISIONS.map(item => ({ ...item, ingredientIds: [...item.ingredientIds], sourceUrls: [...item.sourceUrls], caveats: [...item.caveats] }));
}
const ROUTE_FAMILY_ALIASES: Record<string, string> = {
  labsa: 'labsa-90',
  sles: 'sles-70',
  aos: 'aos-38',
  capb: 'capb-30-uni'
};

export function resolveFunctionalRouting(ingredientId: string): FunctionalRoutingDecision | null {
  const found = DECISIONS.find(item => item.ingredientIds.includes(ingredientId))
    ?? DECISIONS.find(item => item.ingredientIds.includes(ROUTE_FAMILY_ALIASES[ingredientId] || ''));
  return found ? { ...found, ingredientIds: [...found.ingredientIds], sourceUrls: [...found.sourceUrls], caveats: [...found.caveats] } : null;
}
const ROUTE_NAME_ALIASES: Record<string, string> = {
  'labsa 90%': 'labsa-90',
  'labsa (90%)': 'labsa-90',
  'labsa (acid slurry 90%)': 'labsa-90',
  'labsa 90% (acid slurry)': 'labsa-90',
  'labsa 96%': 'labsa-96',
  'labsa (96%)': 'labsa-96',
  'labsa (acid slurry 96%)': 'labsa-96',
  'labsa 96% (acid slurry)': 'labsa-96',
  'linear alkylbenzene sulfonic acid': 'labsa-90',
  'dodecylbenzene sulfonic acid': 'labsa-90'
};

export function isIngredientSurfactantByRouting(
  input: { id?: unknown; canonicalIngredientId?: unknown; ingredientId?: unknown; name?: unknown },
  fallbackRole?: unknown,
  fallbackHlb?: unknown
): boolean {
  const route = resolveFunctionalRoutingForIngredient(input);
  if (route) return Boolean(route.activeMatterEligible) && route.role !== 'POLYMERIC_DISPERSANT' && route.role !== 'IDENTITY_UNRESOLVED';
  const role = String(fallbackRole || '').toLowerCase();
  return role.includes('surfactant') || role.includes('detergent') || (fallbackHlb !== undefined && fallbackHlb !== null);
}

export function summarizeRoutedSurfactantSystem(
  ingredients: Array<{
    id?: unknown;
    canonicalIngredientId?: unknown;
    ingredientId?: unknown;
    name?: unknown;
    role?: unknown;
    category?: unknown;
    hlbValue?: unknown;
    percentage?: unknown;
  }>
): SurfactantSystemSummary {
  const classes = new Set<'ANIONIC' | 'AMPHOTERIC' | 'NONIONIC'>();
  let hasUnresolvedIdentity = false;
  let hasConditionalAmineOxide = false;

  for (const ingredient of ingredients) {
    const percentage = Number(ingredient.percentage);
    if (!Number.isFinite(percentage) || percentage <= 0) continue;

    const route = resolveFunctionalRoutingForIngredient(ingredient);
    if (route?.role === 'IDENTITY_UNRESOLVED') {
      if (route.expectedCategory.toLowerCase().includes('surfactant')) {
        hasUnresolvedIdentity = true;
      }
      continue;
    }
    if (route?.role === 'POLYMERIC_DISPERSANT') continue;
    // Identity-level class fingerprinting is separate from assay eligibility.
    // APG identity is nonionic even while active matter remains fail-closed pending lot evidence.
    if (route?.role === 'NONIONIC_APG' && route.routingClass === 'NONIONIC') {
      classes.add('NONIONIC');
      continue;
    }
    if (route?.activeMatterEligible) {
      if (route.routingClass === 'ANIONIC') classes.add('ANIONIC');
      if (route.routingClass === 'NONIONIC') classes.add('NONIONIC');
      if (route.chargeBehavior === 'ZWITTERIONIC') classes.add('AMPHOTERIC');
      if (route.chargeBehavior === 'PH_DEPENDENT_AMINE_OXIDE') hasConditionalAmineOxide = true;
      continue;
    }

    if (!route) {
      const roleOrCategory = `${String(ingredient.role || '')} ${String(ingredient.category || '')}`.toLowerCase();
      if (
        roleOrCategory.includes('surfactant') ||
        roleOrCategory.includes('detergent') ||
        (ingredient.hlbValue !== undefined && ingredient.hlbValue !== null)
      ) {
        hasUnresolvedIdentity = true;
      }
    }
  }

  const orderedClasses = (['ANIONIC', 'AMPHOTERIC', 'NONIONIC'] as const)
    .filter((routingClass) => classes.has(routingClass));
  const classLabels = orderedClasses.map((routingClass) => ({
    ANIONIC: 'Anionic',
    AMPHOTERIC: 'Zwitterionic amphoteric',
    NONIONIC: 'Nonionic',
  }[routingClass]));

  let label = hasUnresolvedIdentity
    ? 'Incomplete — unresolved surfactant identity'
    : classLabels.length === 1
      ? `${classLabels[0]} surfactant system (class screening)`
      : classLabels.length > 1
        ? `${classLabels.join(' + ')} blend (composition screening)`
        : 'No routed surfactant system';

  if (hasConditionalAmineOxide) {
    label += ' + pH-dependent amine oxide';
  }

  return {
    label,
    hasUnresolvedIdentity,
    hasConditionalAmineOxide,
    classes: orderedClasses,
  };
}

export function resolveFunctionalRoutingForIngredient(input: { id?: unknown; canonicalIngredientId?: unknown; ingredientId?: unknown; name?: unknown }): FunctionalRoutingDecision | null {
  const suppliedId = String(input.canonicalIngredientId || input.ingredientId || input.id || '').trim();
  const byId = suppliedId ? resolveFunctionalRouting(suppliedId) : null;
  if (byId) return byId;
  const suppliedName = String(input.name || '').trim().toLowerCase();
  if (!suppliedName) return null;
  const aliasId = ROUTE_NAME_ALIASES[suppliedName];
  if (aliasId) return resolveFunctionalRouting(aliasId);
  const familyAlias = resolveFunctionalRouting(suppliedName);
  if (familyAlias) return familyAlias;
  const exactCatalogRecord = UNIVERSAL_INGREDIENTS.find(item => item.name.trim().toLowerCase() === suppliedName);
  return exactCatalogRecord ? resolveFunctionalRouting(exactCatalogRecord.id) : null;
}

export function resolveFormulaIntelligenceRouting(ingredientId: string) {
  const route = resolveFunctionalRouting(ingredientId);
  if (!route) return null;
  const chargeLabel = route.role === 'IDENTITY_UNRESOLVED' ? 'Unresolved — blocked'
    : route.chargeBehavior === 'PH_DEPENDENT_AMINE_OXIDE' ? 'Amine Oxide (pH-dependent)'
      : route.chargeBehavior === 'PH_DEPENDENT_ANIONIC' ? 'Anionic (pH-dependent)'
        : route.routingClass === 'ANIONIC' ? 'Anionic'
          : route.routingClass === 'AMPHOTERIC' ? 'Amphoteric'
            : route.routingClass === 'NONIONIC' ? 'Nonionic' : 'Unresolved — blocked';
  return { chargeLabel, familyLabel: route.role === 'IDENTITY_UNRESOLVED' ? 'Identity unresolved' : route.role === 'AMINE_OXIDE_SURFACTANT' ? 'Amine Oxide (pH-dependent)' : route.role.replace(/_/g, ' '), hlbEligible: route.hlbEligible, identityBlocked: route.role === 'IDENTITY_UNRESOLVED', route };
}
export function validateFunctionalRoutingAgainstCatalog(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const decision of DECISIONS) for (const id of decision.ingredientIds) {
    if (seen.has(id)) errors.push('duplicate functional routing ID: ' + id);
    seen.add(id);
    const record = UNIVERSAL_INGREDIENTS.find(item => item.id === id);
    if (!record) { errors.push('missing catalog record: ' + id); continue; }
    if (record.category !== decision.expectedCategory) errors.push('category drift: ' + id);
    if (record.inciName !== decision.expectedInci) errors.push('INCI drift: ' + id);
    if (decision.routingClass === 'BLOCKED' && (decision.activeMatterEligible || decision.hlbEligible || decision.pureComponentCmcEligible)) errors.push('blocked identity has enabled property model: ' + id);
    if (decision.role === 'POLYMERIC_DISPERSANT' && decision.activeMatterEligible) errors.push('polymeric dispersant incorrectly eligible as detergent active: ' + id);
  }
  return errors;
}
