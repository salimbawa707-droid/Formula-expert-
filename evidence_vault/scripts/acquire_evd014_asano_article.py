#!/usr/bin/env python3
"""Acquire and audit the publisher-hosted EVD-014 Asano et al. article."""
from __future__ import annotations
import hashlib
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from pypdf import PdfReader
from io import BytesIO

ARTICLE_URL = "https://www.jstage.jst.go.jp/article/jos/74/4/74_ess24197/_article/-char/en"
PDF_URL = "https://www.jstage.jst.go.jp/article/jos/74/4/74_ess24197/_pdf/-char/en"
DOI = "10.5650/jos.ess24197"
TITLE = "Study of Foam in Dishwashing Detergents: Effect of Nonionic Surfactant Addition on Foam Formation"
AUTHORS = ["Hotaka Asano", "Masako Nomura", "Yukihiro Kaneko", "Masaru Oya", "Kenji Aramaki"]
LICENSE_PHRASES = (
    "This article is licensed under a Creative Commons Attribution (CC BY) license",
    "Creative Commons Attribution 4.0 International",
    "CC BY 4.0",
)
ROOT = Path("evidence_vault/datasets/evd014_asano")
RAW = ROOT / "raw"
MANIFEST = ROOT / "data-manifest.json"

def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "SCI-LAB-Evidence-Audit/1.0"})
    with urllib.request.urlopen(req, timeout=60) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status} for {url}")
        return response.read()

def validate_article_html(html: str) -> dict:
    folded = html.casefold()
    if TITLE.casefold() not in folded:
        raise ValueError("Publisher article title not found")
    if DOI.casefold() not in folded:
        raise ValueError("Publisher DOI not found")
    if not any(phrase.casefold() in folded for phrase in LICENSE_PHRASES):
        raise ValueError("Article-level CC BY license notice not found on publisher page")
    if "377-384" not in folded and "377–384" not in html:
        raise ValueError("Expected journal page range 377-384 not found")
    return {
        "title": TITLE,
        "doi": DOI,
        "authors": AUTHORS,
        "journal": "Journal of Oleo Science",
        "volume": 74,
        "issue": 4,
        "pages": "377-384",
        "year": 2025,
        "license": "CC BY 4.0",
        "licenseEvidence": "Publisher article page explicitly states Creative Commons Attribution 4.0 International.",
        "articleUrl": ARTICLE_URL,
        "pdfUrl": PDF_URL,
    }

def validate_pdf(pdf_bytes: bytes) -> tuple[int, str]:
    if not pdf_bytes.startswith(b"%PDF-"):
        raise ValueError("Downloaded source is not a PDF")
    reader = PdfReader(BytesIO(pdf_bytes), strict=True)
    if len(reader.pages) != 8:
        raise ValueError(f"Expected 8 article pages, found {len(reader.pages)}")
    first_text = reader.pages[0].extract_text() or ""
    last_text = reader.pages[-1].extract_text() or ""
    all_text = first_text + "\n" + last_text
    for token in ("Study of Foam in Dishwashing Detergents", DOI):
        if token.casefold() not in all_text.casefold():
            raise ValueError(f"PDF text does not contain expected source marker: {token}")
    return len(reader.pages), all_text

def main() -> None:
    article_bytes = fetch(ARTICLE_URL)
    html = article_bytes.decode("utf-8", errors="replace")
    metadata = validate_article_html(html)
    pdf_bytes = fetch(PDF_URL)
    page_count, extracted = validate_pdf(pdf_bytes)
    RAW.mkdir(parents=True, exist_ok=True)
    pdf_path = RAW / "Asano_2025_J_Oleo_Sci_74_377-384.pdf"
    pdf_path.write_bytes(pdf_bytes)
    manifest = {
        "auditId": "EVD-014-PUBLISHER-SOURCE-ARCHIVE-2026-12-30",
        "sourceId": "EVD-014",
        "acquiredAtUtc": datetime.now(timezone.utc).isoformat(),
        "metadata": metadata,
        "file": {
            "path": str(pdf_path),
            "bytes": len(pdf_bytes),
            "md5": hashlib.md5(pdf_bytes).hexdigest(),
            "sha256": hashlib.sha256(pdf_bytes).hexdigest(),
            "pages": page_count,
            "contentValidation": "PDF signature, 8-page count, title and DOI verified; article-level CC BY 4.0 independently verified on publisher HTML page",
        },
        "limitations": [
            "This archives the publisher article PDF only; it does not establish access to unpublished raw experimental data.",
            "Scientific applicability remains limited to the reported AES/DDAO aqueous systems and reported observables.",
            "This source is not a matched finished-formula validation dataset.",
        ],
        "phase4b": "OPEN",
        "phase5": "LOCKED",
    }
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
