# ECC Remaining & Deferred Work

Items intentionally deferred or kept disabled-by-default after auditing `SCI-LAB_ECC_Selected_Resources.zip`:

1. **External Search Providers (`exa-search` skill)**:
   - `EXA_API_KEY` and `FIRECRAWL_API_KEY` are not configured in this deployment.
   - `src/services/researchTaskRunner.ts` exposes an explicit disabled-by-default provider status interface (`CONFIGURED = false`) and fails closed without fabricating search results or credentials.
2. **Untrusted Subprocess Isolation Backend (`eval-harness/gate.js`)**:
   - ECC's `gate.js` intentionally refuses arbitrary subprocess evaluation (`gate.isolation_required`) until a verified OS sandbox/container isolation layer is attached.
   - SCI-LAB preserves that fail-closed boundary: `src/utils/scientificAiEvalHarness.ts` runs strictly in-process deterministic TypeScript evaluation cases and static reward-hack tripwires, never arbitrary shell/code execution.
3. **Multi-Run Retrospective Aggregator (`eval-harness/retrospective.js`)**:
   - Automated cross-capsule failure clustering across historical eval archives can be wired if persistent server-side eval archives are added later.
4. **MCP Supply-Chain Review Policy (`mcp-dependency-review` skill)**:
   - No `.mcp.json` or MCP server runtime exists in Formula Expert; apply ECC's pinned-version, secret-scope, and read-only default checklist if any MCP connector is added later.
5. **Offline Mobile Bundle Signing Keypair**:
   - `buildExecutionReceipt` / `verifyExecutionReceipt` in `src/utils/eccSecurityEnvelope.ts` provide a clean detached signer/verifier hook without generating or hardcoding cryptographic keys.
