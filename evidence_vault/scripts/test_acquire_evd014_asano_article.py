import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path("evidence_vault/scripts/acquire_evd014_asano_article.py")
spec = importlib.util.spec_from_file_location("evd014", SCRIPT)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class EVD014AcquisitionTests(unittest.TestCase):
    def test_publisher_metadata_requires_exact_article_identity(self):
        html = f"<title>{module.TITLE}</title><meta name='doi' content='{module.DOI}'><p>377-384</p><p>This article is licensed under a Creative Commons Attribution (CC BY) license</p>"
        result = module.validate_article_html(html)
        self.assertEqual(result["license"], "CC BY 4.0")
        self.assertEqual(result["doi"], module.DOI)

    def test_wrong_doi_is_rejected(self):
        html = f"<title>{module.TITLE}</title><p>10.0000/wrong</p><p>377-384</p><p>Creative Commons Attribution 4.0 International</p>"
        with self.assertRaisesRegex(ValueError, "DOI"):
            module.validate_article_html(html)

    def test_missing_article_level_license_is_rejected(self):
        html = f"<title>{module.TITLE}</title><p>{module.DOI}</p><p>377-384</p>"
        with self.assertRaisesRegex(ValueError, "license"):
            module.validate_article_html(html)

    def test_wrong_title_is_rejected(self):
        html = f"<title>Different article</title><p>{module.DOI}</p><p>377-384</p><p>CC BY 4.0</p>"
        with self.assertRaisesRegex(ValueError, "title"):
            module.validate_article_html(html)

if __name__ == "__main__":
    unittest.main()
