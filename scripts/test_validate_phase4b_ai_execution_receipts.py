#!/usr/bin/env python3
"""Negative and positive tests for Phase 4B AI execution receipt validation."""
from __future__ import annotations

import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from validate_phase4b_ai_execution_receipts import validate_pair


class ExecutionReceiptTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.vault = self.root / "evidence_vault" / "ai_review"
        self.vault.mkdir(parents=True)
        self.pair = {"pass_a": self._pass("A", "SOURCE_FIRST_TRANSCRIPTION", "10:00:00Z"),
                     "pass_b": self._pass("B", "INDEPENDENT_SOURCE_RECHECK", "10:10:00Z")}
        self.pair["pass_b"]["started_at"] = "2026-11-26T10:10:00Z"
        self.pair["pass_b"]["completed_at"] = "2026-11-26T10:12:00Z"
        self.pair["pass_a"]["started_at"] = "2026-11-26T10:00:00Z"
        self.pair["pass_a"]["completed_at"] = "2026-11-26T10:05:00Z"
        # Both passes pin identical source and protocol bytes.
        for name, content in (("manifest.json", b'{"source":"pinned"}'),
                              ("protocol.md", b"protocol v2")):
            self._write("shared/" + name, content)
        for label in ("A", "B"):
            record = self.pair["pass_" + label.lower()]
            for field, content in (
                ("prompt", (label + " prompt").encode()),
                ("input_bundle", json.dumps({"included_artifacts": ["evidence_vault/ai_review/shared/manifest.json"], "source_manifest_sha256": self._hash(b'{\"source\":\"pinned\"}')}).encode()),
                ("result", (label + " result").encode()),
                ("receipt", json.dumps({"execution_id": label, "session_id": "session-" + label}).encode()),
            ):
                ref = f"evidence_vault/ai_review/{label.lower()}/{field}.dat"
                self._write(ref.removeprefix("evidence_vault/ai_review/"), content)
                record[field + "_ref"] = ref
                record[field + "_sha256"] = hashlib.sha256(content).hexdigest()
        for label in ("A", "B"):
            record = self.pair["pass_" + label.lower()]
            record["source_manifest_ref"] = "evidence_vault/ai_review/shared/manifest.json"
            record["source_manifest_sha256"] = self._hash(b'{"source":"pinned"}')
            record["protocol_ref"] = "evidence_vault/ai_review/shared/protocol.md"
            record["protocol_sha256"] = self._hash(b"protocol v2")
            receipt = {
                "execution_id": record["execution_id"],
                "session_id": record["session_id"],
                "reviewer_tool": record["reviewer_tool"],
                "model": record["model"],
                "started_at": record["started_at"],
                "completed_at": record["completed_at"],
                "prompt_ref": record["prompt_ref"],
                "prompt_sha256": record["prompt_sha256"],
                "input_bundle_sha256": record["input_bundle_sha256"],
                "protocol_sha256": record["protocol_sha256"],
                "source_manifest_sha256": record["source_manifest_sha256"],
                "result_sha256": record["result_sha256"],
                "allowed_input_refs": [record["source_manifest_ref"]],
                "excluded_artifact_refs": [self.pair["pass_a"]["result_ref"]] if label == "B" else [],
            }
            receipt_bytes = json.dumps(receipt, sort_keys=True).encode()
            receipt_path = self.vault / record["receipt_ref"].removeprefix("evidence_vault/ai_review/")
            receipt_path.write_bytes(receipt_bytes)
            record["receipt_sha256"] = self._hash(receipt_bytes)

    def tearDown(self):
        self.tmp.cleanup()

    def _write(self, rel, content):
        path = self.vault / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)

    @staticmethod
    def _hash(content):
        return hashlib.sha256(content).hexdigest()

    def _pass(self, label, method, start):
        return {
            "method": method, "execution_id": "exec-" + label, "session_id": "session-" + label,
            "reviewer_tool": "ChatGPT" if label == "A" else "GitHub Copilot Code Review",
            "model": "declared-model", "started_at": "2026-11-26T" + start,
            "completed_at": "2026-11-26T10:02:00Z",
            "source_manifest_ref": "", "source_manifest_sha256": "",
            "protocol_ref": "", "protocol_sha256": "",
            "prompt_ref": "", "prompt_sha256": "",
            "input_bundle_ref": "", "input_bundle_sha256": "",
            "result_ref": "", "result_sha256": "",
            "receipt_ref": "", "receipt_sha256": "",
        }

    def test_valid_receipts_and_hashes_pass(self):
        self.assertEqual(validate_pair(self.pair, self.root), [])

    def test_same_execution_id_fails(self):
        self.pair["pass_b"]["execution_id"] = self.pair["pass_a"]["execution_id"]
        self.assertTrue(any("distinct execution_id" in e for e in validate_pair(self.pair, self.root)))

    def test_same_session_id_fails(self):
        self.pair["pass_b"]["session_id"] = self.pair["pass_a"]["session_id"]
        self.assertTrue(any("distinct session_id" in e for e in validate_pair(self.pair, self.root)))

    def test_same_reviewer_tool_fails(self):
        self.pair["pass_b"]["reviewer_tool"] = self.pair["pass_a"]["reviewer_tool"]
        self.assertTrue(any("distinct reviewer_tool" in e for e in validate_pair(self.pair, self.root)))

    def test_same_prompt_ref_fails(self):
        self.pair["pass_b"]["prompt_ref"] = self.pair["pass_a"]["prompt_ref"]
        self.assertTrue(any("distinct prompt_ref" in e for e in validate_pair(self.pair, self.root)))

    def test_same_prompt_hash_fails(self):
        self.pair["pass_b"]["prompt_sha256"] = self.pair["pass_a"]["prompt_sha256"]
        self.assertTrue(any("distinct prompt_sha256" in e for e in validate_pair(self.pair, self.root)))

    def test_receipt_model_binding_fails(self):
        record = self.pair["pass_b"]
        ref = self.vault / record["receipt_ref"].removeprefix("evidence_vault/ai_review/")
        receipt = json.loads(ref.read_text())
        receipt["model"] = "different-model"
        payload = json.dumps(receipt, sort_keys=True).encode()
        ref.write_bytes(payload)
        record["receipt_sha256"] = self._hash(payload)
        self.assertTrue(any("does not attest matching model" in e for e in validate_pair(self.pair, self.root)))

    def test_receipt_reviewer_tool_binding_fails(self):
        record = self.pair["pass_b"]
        ref = self.vault / record["receipt_ref"].removeprefix("evidence_vault/ai_review/")
        receipt = json.loads(ref.read_text())
        receipt["reviewer_tool"] = "different-tool"
        payload = json.dumps(receipt, sort_keys=True).encode()
        ref.write_bytes(payload)
        record["receipt_sha256"] = self._hash(payload)
        self.assertTrue(any("does not attest matching reviewer_tool" in e for e in validate_pair(self.pair, self.root)))

    def test_pass_b_before_pass_a_completion_fails(self):
        self.pair["pass_b"]["started_at"] = "2026-11-26T10:04:00Z"
        self.assertTrue(any("after Pass A is complete" in e for e in validate_pair(self.pair, self.root)))

    def test_pass_b_bundle_containing_pass_a_result_fails(self):
        record = self.pair["pass_b"]
        bundle = json.dumps({
            "included_artifacts": [self.pair["pass_a"]["result_ref"]],
            "source_manifest_sha256": record["source_manifest_sha256"],
        }).encode()
        ref = self.vault / record["input_bundle_ref"].removeprefix("evidence_vault/ai_review/")
        ref.write_bytes(bundle)
        record["input_bundle_sha256"] = self._hash(bundle)
        self.assertTrue(any("includes Pass A result" in e for e in validate_pair(self.pair, self.root)))

    def test_tampered_receipt_fails(self):
        record = self.pair["pass_b"]
        ref = self.vault / record["receipt_ref"].removeprefix("evidence_vault/ai_review/")
        ref.write_text('{"tampered":true}')
        self.assertTrue(any("SHA-256 mismatch" in e for e in validate_pair(self.pair, self.root)))

    def test_path_traversal_fails(self):
        self.pair["pass_b"]["result_ref"] = "evidence_vault/ai_review/../../outside"
        self.assertTrue(any("unsafe artifact reference" in e or "outside" in e for e in validate_pair(self.pair, self.root)))

    def test_dot_and_empty_path_segments_fail(self):
        record = self.pair["pass_b"]
        original = record["result_ref"]
        for unsafe in (
            "evidence_vault/ai_review/./b/result.json",
            "evidence_vault/ai_review//b/result.json",
        ):
            with self.subTest(reference=unsafe):
                record["result_ref"] = unsafe
                errors = validate_pair(self.pair, self.root)
                self.assertTrue(any("unsafe artifact reference" in error for error in errors))
        record["result_ref"] = original

    def test_missing_receipt_hash_fails(self):
        self.pair["pass_b"]["receipt_sha256"] = ""
        self.assertTrue(any("pass_b.receipt_sha256 is required" in e for e in validate_pair(self.pair, self.root)))

    def test_symlink_escape_fails(self):
        outside = self.root / "outside-result.json"
        outside.write_text('{"outside":true}')
        link = self.vault / "b" / "escape.json"
        link.symlink_to(outside)
        self.pair["pass_b"]["result_ref"] = "evidence_vault/ai_review/b/escape.json"
        self.assertTrue(any("symbolic link" in e for e in validate_pair(self.pair, self.root)))

    def test_pass_b_bundle_with_extra_artifact_fails(self):
        record = self.pair["pass_b"]
        bundle = json.dumps({
            "included_artifacts": [record["source_manifest_ref"], "evidence_vault/ai_review/unapproved-extra.json"],
            "source_manifest_sha256": record["source_manifest_sha256"],
        }).encode()
        ref = self.vault / record["input_bundle_ref"].removeprefix("evidence_vault/ai_review/")
        ref.write_bytes(bundle)
        record["input_bundle_sha256"] = self._hash(bundle)
        self.assertTrue(any("only its pinned source manifest" in e for e in validate_pair(self.pair, self.root)))

    def test_passes_must_share_same_source_manifest(self):
        self.pair["pass_b"]["source_manifest_sha256"] = "0" * 64
        self.assertTrue(any("share pinned source_manifest_sha256" in e for e in validate_pair(self.pair, self.root)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
