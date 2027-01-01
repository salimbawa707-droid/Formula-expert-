#!/usr/bin/env python3
"""Fetch public SDS/TDS references with bounded downloads and byte-level receipts.

Run from the repository root:
  python3 evidence_vault/scripts/fetch_and_hash_public_references_2027-01-01.py

Only rows explicitly typed as public SDS/TDS references are downloaded. Product
listings and dataset metadata are recorded as skipped. This script does not
bypass logins, paywalls, CAPTCHAs or access controls, and a download is not a
matching-lot CoA or supplier-grade verification.
"""
from __future__ import annotations

import csv
import hashlib
import re
import urllib.parse
import urllib.request
from pathlib import Path

INPUT_CSV = Path("evidence_vault/datasets/phase4b_public_supplier_sds_tds_supplement_2027-01-01.csv")
OUT_DIR = Path("evidence_vault/sources/public_supplier_refs_2027-01-01")
RECEIPT_CSV = OUT_DIR / "fetch_receipt_2027-01-01.csv"
MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024
DOWNLOADABLE_DOC_TYPES = {"PUBLIC_SDS_REFERENCE", "PUBLIC_TDS_REFERENCE", "PUBLIC_SDS_TDS_REFERENCE"}


def _safe_stem(group_id: str, row_number: int) -> str:
    stem = re.sub(r"[^A-Za-z0-9._-]+", "_", group_id).strip("._-") or "reference"
    return f"{row_number:03d}_{stem}"


def _download(url: str):
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError("Only credential-free HTTPS source URLs are allowed")
    request = urllib.request.Request(url, headers={"User-Agent": "FormulaExpert-EvidenceAudit/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        data = response.read(MAX_DOWNLOAD_BYTES + 1)
        if len(data) > MAX_DOWNLOAD_BYTES:
            raise ValueError(f"Download exceeds {MAX_DOWNLOAD_BYTES} byte limit")
        final_url = response.geturl()
        final = urllib.parse.urlsplit(final_url)
        if final.scheme != "https" or not final.hostname:
            raise ValueError("Final response URL is not HTTPS")
        content_type = response.headers.get_content_type()
    return data, final_url, content_type


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    receipts = []
    with INPUT_CSV.open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))

    for row_number, row in enumerate(rows, start=1):
        group_id = row.get("group_id", "").strip()
        url = row.get("source_url", "").strip()
        doc_type = row.get("doc_type", "").strip()
        receipt = {
            "row_number": row_number, "group_id": group_id, "source_url": url,
            "final_url": "", "doc_type": doc_type, "status": "", "bytes": "",
            "content_type": "", "file_name": "", "md5": "", "sha256": "", "error": "",
        }
        if doc_type not in DOWNLOADABLE_DOC_TYPES:
            receipt["status"] = "SKIPPED_NON_SDS_TDS_REFERENCE"
            receipts.append(receipt)
            continue
        try:
            data, final_url, content_type = _download(url)
            if data.startswith(b"%PDF-"):
                extension, status = ".pdf", "DOWNLOADED_PDF"
            elif content_type == "text/html":
                extension, status = ".html", "DOWNLOADED_NON_PDF"
            else:
                extension, status = ".bin", "DOWNLOADED_NON_PDF"
            filename = _safe_stem(group_id, row_number) + extension
            (OUT_DIR / filename).write_bytes(data)
            receipt.update({
                "final_url": final_url, "status": status, "bytes": len(data),
                "content_type": content_type, "file_name": filename,
                "md5": hashlib.md5(data).hexdigest(),
                "sha256": hashlib.sha256(data).hexdigest(),
            })
            print(f"{status}: {group_id} -> {filename} ({len(data)} bytes)")
        except Exception as exc:
            receipt["status"] = "FAILED"
            receipt["error"] = f"{type(exc).__name__}: {exc}"
            print(f"FAILED: {group_id}: {receipt['error']}")
        receipts.append(receipt)

    fields = [
        "row_number", "group_id", "source_url", "final_url", "doc_type", "status",
        "bytes", "content_type", "file_name", "md5", "sha256", "error",
    ]
    with RECEIPT_CSV.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(receipts)
    print(f"Receipt written to {RECEIPT_CSV}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
