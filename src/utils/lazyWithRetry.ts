import { ComponentType, lazy, LazyExoticComponent } from 'react';

const RETRY_DELAYS_MS = [350, 800, 1500];

function isTransientImportError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|ChunkLoadError|Unable to preload CSS|Failed to fetch/i.test(
    message
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function retryDynamicImport<T>(
  importer: () => Promise<T>,
  delaysMs: readonly number[] = RETRY_DELAYS_MS
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    try {
      return await importer();
    } catch (error) {
      lastError = error;
      if (!isTransientImportError(error) || attempt === delaysMs.length) {
        throw error;
      }
      await wait(delaysMs[attempt]);
    }
  }
  throw lastError;
}

export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(() => retryDynamicImport(importer));
}
