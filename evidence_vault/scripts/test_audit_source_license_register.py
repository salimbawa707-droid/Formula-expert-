#!/usr/bin/env python3
"""Regression tests for source-level license evidence and restrictions."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from audit_source_license_register import audit

ZENODO_URL = "https://zenodo.org/records/18961871"


def row(source_id, license_status, status, source=ZENODO_URL):
    return {"source_id": source_id, "license_status": license_status, "status": status, "source": source}


class SourceLicenseRegisterTests(unittest.TestCase):
    def zenodo_rows(self):
        return [
            row(
                f"SRC-ZEN-18961871-{suffix}",
                "CC-BY-4.0_CONFIRMED_OFFICIAL_ZENODO_RECORD",
                "RAW_ARCHIVED_CC_BY_4.0_LICENSE_VERIFIED_PARSER_VERIFIED_PENDING_APPLICABILITY_REVIEW",
            )
            for suffix in ("SOLFLOW", "RHEO", "BUBBLE", "FILM")
        ]

    def surfpro_row(self):
        return row(
            "SRC-SURFPRO-15861809",
            "ZENODO_RECORD_DECLARES_CC_BY_4.0_REPOSITORY_LICENSE_CC_BY_NC_SA_4.0_RIGHTS_HOLDER_SCOPE_CLARIFICATION_PENDING",
            "RAW_BYTES_HASH_MATCHED_COMMERCIAL_REUSE_NOT_CLEARED_RIGHTS_REVIEW_PENDING",
            source="https://zenodo.org/records/15861809",
        )

    def test_official_zenodo_cc_by_license_is_accepted_with_archival_status(self):
        self.assertEqual(audit(self.zenodo_rows() + [self.surfpro_row()]), [])

    def test_blank_zenodo_license_is_not_promoted(self):
        rows = self.zenodo_rows() + [self.surfpro_row()]
        rows[0]["license_status"] = "ZENODO_RIGHTS_FIELD_BLANK_COMMERCIAL_REUSE_UNCLEARED"
        self.assertTrue(any("official Zenodo CC BY 4.0 license evidence is missing" in e for e in audit(rows)))

    def test_license_claim_without_archival_verification_fails(self):
        rows = self.zenodo_rows() + [self.surfpro_row()]
        rows[1]["status"] = "RAW_ARCHIVED_LICENSE_UNVERIFIED"
        self.assertTrue(any("license-verification state" in e for e in audit(rows)))

    def test_wrong_source_url_fails_closed(self):
        rows = self.zenodo_rows() + [self.surfpro_row()]
        rows[2]["source"] = "https://example.com/zenodo-copy"
        self.assertTrue(any("official Zenodo record URL" in e for e in audit(rows)))

    def test_surfpro_record_and_repository_rights_scopes_must_both_remain_visible(self):
        rows = self.zenodo_rows() + [
            row("SRC-SURFPRO-15861809", "CC-BY-4.0", "RAW_ARCHIVED", source="https://zenodo.org/records/15861809")
        ]
        errors = audit(rows)
        self.assertTrue(any("repository CC BY-NC-SA 4.0" in e for e in errors))
        self.assertTrue(any("Zenodo record-level CC BY 4.0" in e for e in errors))
        self.assertTrue(any("commercial reuse must remain blocked" in e for e in errors))

    def test_missing_zenodo_record_fails(self):
        rows = self.zenodo_rows()[1:] + [self.surfpro_row()]
        self.assertTrue(any("missing source record" in e for e in audit(rows)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
