import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

const LEGACY_SYMBOLS = new Set([
  'calculateActiveMatter',
  'calculateActiveSurfactants',
  'calculateRawSurfactants',
  'evaluateAuthoritativeActiveMatter',
  'calculateFormulaCost',
  'calculateBatchCost',
  'calculateCommercialMarginChain',
]);
const BOUNDED_SYMBOLS = new Set([
  'buildBoundedActiveMatterReport',
  'buildBoundedCostReport',
  'calculateBoundedActiveMatter',
  'calculateBoundedFormulaCost',
]);

type SymbolUse = { exportedName: string; localName: string; importFrom: string; calls: number };
export type CallSiteInventoryEntry = {
  file: string;
  legacy: SymbolUse[];
  bounded: SymbolUse[];
  status: 'BOUNDED_AND_LEGACY_REVIEW_REQUIRED' | 'BOUNDED_PATH_REVIEW_REQUIRED' | 'LEGACY_ONLY_REVIEW_REQUIRED';
};

function sourceFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name) ? [full] : [];
  }).sort();
}

export function scanPhase5B1CallSites(sourceRoot = path.resolve(process.cwd(), 'src')): CallSiteInventoryEntry[] {
  const output: CallSiteInventoryEntry[] = [];
  for (const absolutePath of sourceFiles(sourceRoot)) {
    const sourceText = fs.readFileSync(absolutePath, 'utf8');
    const source = ts.createSourceFile(absolutePath, sourceText, ts.ScriptTarget.Latest, true,
      absolutePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const imported = new Map<string, SymbolUse>();
    const namespaceImports = new Map<string, string>();

    const visitImports = (node: ts.Node) => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const modulePath = node.moduleSpecifier.text;
        const clause = node.importClause;
        if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
          for (const specifier of clause.namedBindings.elements) {
            const exportedName = (specifier.propertyName ?? specifier.name).text;
            if (LEGACY_SYMBOLS.has(exportedName) || BOUNDED_SYMBOLS.has(exportedName)) {
              imported.set(specifier.name.text, { exportedName, localName: specifier.name.text, importFrom: modulePath, calls: 0 });
            }
          }
        } else if (clause?.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
          namespaceImports.set(clause.namedBindings.name.text, modulePath);
        }
      }
      ts.forEachChild(node, visitImports);
    };
    visitImports(source);

    const visitCalls = (node: ts.Node) => {
      if (ts.isCallExpression(node)) {
        const expression = node.expression;
        if (ts.isIdentifier(expression)) {
          const use = imported.get(expression.text);
          if (use) use.calls += 1;
        } else if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression)) {
          const modulePath = namespaceImports.get(expression.expression.text);
          const exportedName = expression.name.text;
          if (modulePath && (LEGACY_SYMBOLS.has(exportedName) || BOUNDED_SYMBOLS.has(exportedName))) {
            const key = expression.expression.text + '.' + exportedName;
            const existing = imported.get(key);
            if (existing) existing.calls += 1;
            else imported.set(key, { exportedName, localName: key, importFrom: modulePath, calls: 1 });
          }
        }
      }
      ts.forEachChild(node, visitCalls);
    };
    visitCalls(source);

    const uses = [...imported.values()].filter((use) => use.calls > 0 || use.exportedName === 'ActiveMatterEngine');
    if (!uses.length) continue;
    const legacy = uses.filter((use) => LEGACY_SYMBOLS.has(use.exportedName));
    const bounded = uses.filter((use) => BOUNDED_SYMBOLS.has(use.exportedName));
    const status: CallSiteInventoryEntry['status'] = legacy.length && bounded.length
      ? 'BOUNDED_AND_LEGACY_REVIEW_REQUIRED'
      : bounded.length ? 'BOUNDED_PATH_REVIEW_REQUIRED' : 'LEGACY_ONLY_REVIEW_REQUIRED';
    output.push({ file: path.relative(process.cwd(), absolutePath).replace(/\\/g, '/'), legacy, bounded, status });
  }
  return output.sort((a, b) => a.file.localeCompare(b.file));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const entries = scanPhase5B1CallSites();
  const summary = {
    schemaVersion: 1,
    scope: 'src/**/*.ts and src/**/*.tsx',
    note: 'Static import/call inventory only. Presence of a bounded path does not prove every value or consumer is migrated; manual review remains required.',
    totalFiles: entries.length,
    legacyOnlyFiles: entries.filter((entry) => entry.status === 'LEGACY_ONLY_REVIEW_REQUIRED').length,
    boundedAndLegacyFiles: entries.filter((entry) => entry.status === 'BOUNDED_AND_LEGACY_REVIEW_REQUIRED').length,
    boundedPathFiles: entries.filter((entry) => entry.status === 'BOUNDED_PATH_REVIEW_REQUIRED').length,
    entries,
  };
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}
