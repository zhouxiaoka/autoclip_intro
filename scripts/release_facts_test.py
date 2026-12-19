"""已提交的发布槽位必须与 data/release.json 一致，且不把历史版本改成当前版。"""

import json
import re
import unittest
from pathlib import Path

from sync_templates import catalog_tier_label

ROOT = Path(__file__).resolve().parents[1]


class CommittedRelease(unittest.TestCase):
    def test_slots_match_the_stable_release_document(self):
        document = json.loads((ROOT / "data/release.json").read_text(encoding="utf-8"))
        self.assertFalse(document["draft"])
        self.assertFalse(document["prerelease"])
        version = document["version"]
        self.assertEqual(document["tag"], f"v{version}")
        mac = document["assets"]["mac"]
        win = document["assets"]["win"]
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        english = (ROOT / "en/index.html").read_text(encoding="utf-8")
        publish = (ROOT / "guides/publish/index.html").read_text(encoding="utf-8")
        brief = (ROOT / "llms.txt").read_text(encoding="utf-8")
        full = (ROOT / "llms-full.txt").read_text(encoding="utf-8")
        spanish = (ROOT / "es/index.html").read_text(encoding="utf-8")
        for page in (index, english, spanish):
            self.assertIn(f'"softwareVersion": "{version}"', page)
            self.assertIn(f"当前版本 {version}", page)
            self.assertIn(f"v{version} for Windows", page)
            self.assertIn(f"/v{version}/{mac['name']}", page)
            self.assertIn(f"/v{version}/{win['name']}", page)
            self.assertIn(f"v{version} · {mac['size_mb']} MB", page)
            self.assertIn(f"v{version} · {win['size_mb']} MB", page)
            self.assertIn(f"'hero.note':'v{version}", page)
        for needle in (
            f"现为 v{version}",
            f"current release (v{version})",
            f"現在 v{version}",
            f"지금 v{version}",
            f"versión actual (v{version})",
            f"versão atual (v{version})",
            f"сейчас v{version}",
            f"version actuelle (v{version})",
        ):
            self.assertIn(needle, publish)
        self.assertIn("自 v1.3.2", publish)
        self.assertIn(f"Version {version} ships", brief)
        self.assertIn("official 1.5.0", brief)
        self.assertIn(f"## Current product ({version})", full)
        self.assertIn(f"macOS ~{mac['size_mb']} MB, Windows ~{win['size_mb']} MB", full)
        self.assertIn("Official AutoClip 1.5.0", full)
        self.assertIn(">AutoClip 1.5.0<", index)
        for gs_rel in ("features/game-streams/index.html", "en/features/game-streams/index.html"):
            gs = (ROOT / gs_rel).read_text(encoding="utf-8")
            self.assertIn(f"/v{version}/{mac['name']}", gs)
            self.assertIn(f"/v{version}/{win['name']}", gs)
            self.assertIn(f"v{version} · {mac['size_mb']} MB", gs)
            self.assertIn(f"v{version} · {win['size_mb']} MB", gs)
        for tpl_rel in ("templates/index.html", "en/templates/index.html"):
            tpl_html = (ROOT / tpl_rel).read_text(encoding="utf-8")
            self.assertIn(f'"softwareVersion": "{version}"', tpl_html)
            self.assertIn(f"AutoClip v{version}", tpl_html)

        folio_js = (ROOT / "assets/folio/folio.js").read_text(encoding="utf-8")
        self.assertIn(f"New in {version}", folio_js)
        self.assertIn(f"AutoClip Desktop  /  v{version}", folio_js)
        self.assertNotIn("New in 1.7.6", folio_js)

        folio_i18n = (ROOT / "assets/folio/translations.js").read_text(encoding="utf-8")
        self.assertIn(f"// AutoClip Desktop v{version}", folio_i18n)
        self.assertIn(f'"New in {version}"', folio_i18n)
        self.assertIn("v1.7.3+", folio_i18n)
        self.assertNotIn("1.7.6", folio_i18n)

        growth = (ROOT / "data/growth-content.json").read_text(encoding="utf-8")
        self.assertIn(f"v{version}", growth)
        self.assertIn("v1.7.3+", growth)
        self.assertIn("v1.6.8+", growth)
        self.assertIsNone(re.search(r"v1\.7\.(?:6(?!\+)|7|8)\b", growth))

    def test_template_tier_and_no_stale_36_leftovers(self):
        catalog = json.loads((ROOT / "data/templates-catalog.json").read_text(encoding="utf-8"))
        tier = catalog_tier_label(len(catalog["templates"]))
        for rel in (
            "llms.txt",
            "llms-full.txt",
            "index.html",
            "en/index.html",
            "wrapped/index.html",
            "features/style-cloner/index.html",
            "use-cases/podcast/index.html",
            "use-cases/course/index.html",
            "assets/folio/translations.js",
            "data/growth-content.json",
        ):
            text = (ROOT / rel).read_text(encoding="utf-8")
            self.assertIn(tier, text, f"{rel} missing expected auto-tier {tier}")
            self.assertIsNone(
                re.search(r"\b36\b(?:\+| 个| 套| 款| free| built| template| шаблон)|模板库 \(36\)|Templates \(36\)", text, re.I),
                f"{rel} still contains stale 36-template copy",
            )


if __name__ == "__main__":
    unittest.main()
