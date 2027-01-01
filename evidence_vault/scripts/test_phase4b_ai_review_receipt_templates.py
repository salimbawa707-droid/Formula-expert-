#!/usr/bin/env python3
"""Regression checks for protocol-v2 Phase 4B AI execution receipt templates."""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TEMPLATES = ROOT / "evidence_vault" / "ai_review" / "templates"
REQUIRED = {
    "executionId", "sessionId", "reviewerTool", "model",
    "startedAt", "completedAt", "promptRef", "promptSha256",
    "inputBundleSha256", "protocolVersionHash", "sourceManifestSha256",
    "resultSha256", "allowedInputRefs", "excludedArtifactRefs",
}


class ReceiptTemplateTests(unittest.TestCase):
    def load(self, name):
        return json.loads((TEMPLATES / name).read_text(encoding="utf-8"))

    def test_pass_a_template_matches_receipt_protocol(self):
        receipt = self.load("pass_a_execution_receipt.template.json")
        self.assertEqual(set(receipt), REQUIRED)
        self.assertEqual(receipt["promptRef"], "evidence_vault/ai_review/prompts/PASS_A_SOURCE_FIRST_TRANSCRIPTION_v1.md")
        self.assertEqual(receipt["allowedInputRefs"], ["evidence_vault/ai_review/PHASE4B_COMPLETE_MANIFEST.json"])
        self.assertEqual(receipt["excludedArtifactRefs"], [])

    def test_pass_b_template_matches_receipt_protocol_and_excludes_pass_a(self):
        receipt = self.load("pass_b_execution_receipt.template.json")
        self.assertEqual(set(receipt), REQUIRED)
        self.assertEqual(receipt["promptRef"], "evidence_vault/ai_review/prompts/PASS_B_INDEPENDENT_SOURCE_RECHECK_v1.md")
        self.assertEqual(receipt["allowedInputRefs"], ["evidence_vault/ai_review/PHASE4B_COMPLETE_MANIFEST.json"])
        self.assertEqual(len(receipt["excludedArtifactRefs"]), 1)
        self.assertIn("pass-a", receipt["excludedArtifactRefs"][0])

    def test_templates_are_unexecuted_placeholders(self):
        for name in ("pass_a_execution_receipt.template.json", "pass_b_execution_receipt.template.json"):
            receipt = self.load(name)
            for field in REQUIRED - {"allowedInputRefs", "excludedArtifactRefs", "promptRef"}:
                self.assertEqual(receipt[field], "", f"{name}: {field} must remain unfilled")
if __name__ == "__main__":
    unittest.main(verbosity=2)
