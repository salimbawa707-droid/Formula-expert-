#!/usr/bin/env python3
"""Offline tests for bounded public SDS/TDS fetch and hash receipts."""
import csv
import hashlib
import importlib.util
import tempfile
import unittest
from email.message import Message
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "evidence_vault/scripts/fetch_and_hash_public_references_2027-01-01.py"
SPEC = importlib.util.spec_from_file_location("fetch_public_refs", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class FakeResponse:
    def __init__(self, data, content_type="application/pdf", url="https://example.org/file"):
        self.data = data
        self.headers = Message()
        self.headers["Content-Type"] = content_type
        self.url = url

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def read(self, limit=-1):
        return self.data[:limit]

    def geturl(self):
        return self.url


class FetchPublicRefsTests(unittest.TestCase):
    def test_pdf_is_saved_with_real_hash_and_pdf_extension(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            input_csv = root / "input.csv"
            input_csv.write_text(
                "group_id,source_url,doc_type\nMICG-001,https://example.org/a,PUBLIC_SDS_REFERENCE\n",
                encoding="utf-8",
            )
            out_dir = root / "out"
            with patch.object(MODULE, "INPUT_CSV", input_csv), patch.object(MODULE, "OUT_DIR", out_dir), patch.object(
                MODULE, "RECEIPT_CSV", out_dir / "receipt.csv"
            ), patch.object(MODULE.urllib.request, "urlopen", return_value=FakeResponse(b"%PDF-1.7 test")):
                self.assertEqual(MODULE.main(), 0)
            with (out_dir / "receipt.csv").open(newline="", encoding="utf-8") as handle:
                receipt = next(csv.DictReader(handle))
            self.assertEqual(receipt["status"], "DOWNLOADED_PDF")
            self.assertTrue(receipt["file_name"].endswith(".pdf"))
            self.assertEqual(receipt["sha256"], hashlib.sha256(b"%PDF-1.7 test").hexdigest())

    def test_product_listing_is_skipped_without_network_access(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            input_csv = root / "input.csv"
            input_csv.write_text(
                "group_id,source_url,doc_type\nMICG-004,https://example.org/page,SUPPLIER_PUBLIC_PRODUCT_LISTING\n",
                encoding="utf-8",
            )
            out_dir = root / "out"
            with patch.object(MODULE, "INPUT_CSV", input_csv), patch.object(MODULE, "OUT_DIR", out_dir), patch.object(
                MODULE, "RECEIPT_CSV", out_dir / "receipt.csv"
            ), patch.object(MODULE.urllib.request, "urlopen") as mocked:
                self.assertEqual(MODULE.main(), 0)
                mocked.assert_not_called()
            with (out_dir / "receipt.csv").open(newline="", encoding="utf-8") as handle:
                receipt = next(csv.DictReader(handle))
            self.assertEqual(receipt["status"], "SKIPPED_NON_SDS_TDS_REFERENCE")

    def test_download_size_limit_is_enforced(self):
        with patch.object(MODULE.urllib.request, "urlopen", return_value=FakeResponse(b"x" * 20)):
            with patch.object(MODULE, "MAX_DOWNLOAD_BYTES", 10):
                with self.assertRaises(ValueError):
                    MODULE._download("https://example.org/large.pdf")

    def test_non_https_url_is_rejected_before_network(self):
        with patch.object(MODULE.urllib.request, "urlopen") as mocked:
            with self.assertRaises(ValueError):
                MODULE._download("http://example.org/file.pdf")
            mocked.assert_not_called()


if __name__ == "__main__":
    unittest.main(verbosity=2)
