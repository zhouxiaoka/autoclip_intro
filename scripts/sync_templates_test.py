"""Unit tests for scripts/sync_templates.py."""

from __future__ import annotations

import copy
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import sync_templates  # noqa: E402


def _make_isolated_site(tmp: Path) -> Path:
    """Create a self-contained copy of the website files needed by sync_templates & build_search_pages."""
    site = tmp / "site"
    shutil.copytree(
        ROOT,
        site,
        ignore=shutil.ignore_patterns(".git", "__pycache__", "*.pyc", ".DS_Store"),
    )
    return site


class SyncTemplatesTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp_path = Path(self._tmp.name)

    def tearDown(self):
        self._tmp.cleanup()

    def _base_catalog(self) -> dict:
        return json.loads((ROOT / "data/templates-catalog.json").read_text(encoding="utf-8"))

    def _write_catalog(self, name: str, payload: object) -> Path:
        p = self.tmp_path / name
        if isinstance(payload, str):
            p.write_text(payload, encoding="utf-8")
        else:
            p.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        return p

    def test_add_new_cloud_template_generates_seo_and_preserves_existing_102(self):
        site = _make_isolated_site(self.tmp_path)
        before_seo = json.loads((site / "data/templates-seo.json").read_text(encoding="utf-8"))
        before_by_id = {t["id"]: t for t in before_seo["templates"]}

        cat = self._base_catalog()
        cat["updated_at"] = "2026-12-19T08:00:00+00:00"
        new_tpl = {
            "id": "ember_notes",
            "version": "1.0.0",
            "name": {"zh": "余烬笔记", "en": "Ember Notes", "locales": {}},
            "desc": {
                "zh": "暖炭底色配琥珀色批注横线，适合深度拆书与技术要点讲解",
                "en": "Warm charcoal framing with amber margin rules for book breakdowns and technical explainers",
                "locales": {},
            },
            "tags": ["knowledge", "notes", "editorial"],
            "category": "knowledge",
            "order": 120,
            "sha256": "a" * 64,
            "download_url": "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/ember_notes-1.0.0.zip",
            "size_bytes": 245000,
            "min_app_version": None,
            "author": "AutoClip",
            "featured": False,
            "badge": None,
            "status": "published",
            "target_locales": [],
            "poster_url": "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/ember_notes-1.0.0.poster.webp",
            "preview_mp4_url": "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/ember_notes-1.0.0.preview.mp4",
            "preview_webm_url": "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/ember_notes-1.0.0.preview.webm",
        }
        cat["templates"].append(new_tpl)
        cat_file = self._write_catalog("added.json", cat)

        rc = sync_templates.sync(
            site,
            catalog_url=cat_file.as_uri(),
            fallback_url=None,
            min_templates=100,
        )
        self.assertEqual(rc, 0)

        after_seo = json.loads((site / "data/templates-seo.json").read_text(encoding="utf-8"))
        self.assertEqual(len(after_seo["templates"]), len(before_seo["templates"]) + 1)
        after_by_id = {t["id"]: t for t in after_seo["templates"]}

        # Every existing builtin + handcrafted catalog entry retains its exact curated copy
        for tid, orig in before_by_id.items():
            cur = after_by_id[tid]
            self.assertEqual(cur["zh"], orig["zh"], f"handcrafted zh copy altered for {tid}")
            self.assertEqual(cur["en"], orig["en"], f"handcrafted en copy altered for {tid}")
            self.assertEqual(cur["specs"], orig["specs"], f"specs altered for {tid}")

        # New template entry + bilingual HTML pages + sitemap + FALLBACK_TEMPLATES generated cleanly
        self.assertIn("ember_notes", after_by_id)
        zh_page = (site / "templates/ember_notes/index.html").read_text(encoding="utf-8")
        en_page = (site / "en/templates/ember_notes/index.html").read_text(encoding="utf-8")
        self.assertIn("余烬笔记", zh_page)
        self.assertIn("Ember Notes", en_page)
        self.assertNotIn("ONNX", zh_page)
        self.assertNotIn("ONNX", en_page)
        self.assertNotIn("OpusClip", en_page)
        self.assertNotIn("Submagic", en_page)
        self.assertIn('rel="canonical" href="https://autoclip.tv/en/templates/ember_notes/"', en_page)

        sitemap = (site / "sitemap.xml").read_text(encoding="utf-8")
        self.assertIn("https://autoclip.tv/templates/ember_notes/", sitemap)
        self.assertIn("https://autoclip.tv/en/templates/ember_notes/", sitemap)

        for idx_rel in ("templates/index.html", "en/templates/index.html"):
            idx_html = (site / idx_rel).read_text(encoding="utf-8")
            self.assertIn('href="ember_notes/"', idx_html)
            self.assertIn(f'"numberOfItems": {len(after_seo["templates"])}', idx_html)
            fb_match = re.search(r"const FALLBACK_TEMPLATES = (\[.*?\]);", idx_html, re.DOTALL)
            self.assertIsNotNone(fb_match, f"{idx_rel} missing FALLBACK_TEMPLATES")
            fb_list = json.loads(fb_match.group(1))
            self.assertEqual(len(fb_list), sync_templates.FALLBACK_TEMPLATES_LIMIT)

        # Idempotent --check passes
        rc_check = sync_templates.sync(
            site,
            catalog_url=cat_file.as_uri(),
            fallback_url=None,
            min_templates=100,
            check=True,
        )
        self.assertEqual(rc_check, 0)

    def test_update_existing_template_version_syncs_urls_and_keeps_copy(self):
        site = _make_isolated_site(self.tmp_path)
        before_seo = json.loads((site / "data/templates-seo.json").read_text(encoding="utf-8"))
        orig_db = next(t for t in before_seo["templates"] if t["id"] == "depth_billboard")

        cat = self._base_catalog()
        cat["updated_at"] = "2026-12-20T09:30:00+00:00"
        target = next(t for t in cat["templates"] if t["id"] == "depth_billboard")
        target["version"] = "1.3.0"
        target["size_bytes"] = 351234
        target["poster_url"] = "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/depth_billboard-1.3.0.poster.webp"
        target["preview_mp4_url"] = "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/depth_billboard-1.3.0.preview.mp4"
        target["download_url"] = "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/depth_billboard-1.3.0.zip"
        cat_file = self._write_catalog("updated.json", cat)

        rc = sync_templates.sync(
            site,
            catalog_url=cat_file.as_uri(),
            fallback_url=None,
            min_templates=100,
        )
        self.assertEqual(rc, 0)

        after_seo = json.loads((site / "data/templates-seo.json").read_text(encoding="utf-8"))
        after_db = next(t for t in after_seo["templates"] if t["id"] == "depth_billboard")
        self.assertEqual(after_db["version"], "1.3.0")
        self.assertEqual(after_db["size_bytes"], 351234)
        self.assertEqual(after_db["poster_url"], target["poster_url"])
        self.assertEqual(after_db["preview_mp4_url"], target["preview_mp4_url"])
        self.assertEqual(after_db["zh"], orig_db["zh"])
        self.assertEqual(after_db["en"], orig_db["en"])

        en_page = (site / "en/templates/depth_billboard/index.html").read_text(encoding="utf-8")
        self.assertIn("v1.3.0", en_page)
        self.assertIn("depth_billboard-1.3.0.preview.mp4", en_page)

    def test_remove_cloud_template_cleans_orphans_and_protects_builtins_and_collections(self):
        site = _make_isolated_site(self.tmp_path)
        cat = self._base_catalog()
        cat["updated_at"] = "2026-12-21T10:00:00+00:00"
        # Remove one template referenced by a collection hub (yellow_sans_hook) and one standard template
        removed_id = "yellow_sans_hook"
        cat["templates"] = [t for t in cat["templates"] if t["id"] != removed_id]
        cat_file = self._write_catalog("removed.json", cat)

        rc = sync_templates.sync(
            site,
            catalog_url=cat_file.as_uri(),
            fallback_url=None,
            min_templates=100,
        )
        self.assertEqual(rc, 0)

        # Removed cloud template dirs & sitemap entries are cleaned up
        self.assertFalse((site / "templates" / removed_id).exists())
        self.assertFalse((site / "en/templates" / removed_id).exists())
        sitemap = (site / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn(f"/templates/{removed_id}/", sitemap)

        # All 5 built-ins and all 4 curated collections remain completely intact
        for builtin_id in sync_templates.BUILTIN_IDS:
            self.assertTrue((site / "templates" / builtin_id / "index.html").is_file())
            self.assertTrue((site / "en/templates" / builtin_id / "index.html").is_file())
            self.assertIn(f"https://autoclip.tv/templates/{builtin_id}/", sitemap)
        for col_slug in ("hormozi-captions", "podcast-interview", "gaming-streamer", "screencast-tutorial"):
            self.assertTrue((site / "templates" / col_slug / "index.html").is_file())
            self.assertTrue((site / "en/templates" / col_slug / "index.html").is_file())
            self.assertIn(f"https://autoclip.tv/templates/{col_slug}/", sitemap)

        # Collection hub healed cleanly back to 8 live templates
        gc = json.loads((site / "data/growth-content.json").read_text(encoding="utf-8"))
        hormozi_ids = gc["templates/hormozi-captions/"]["template_ids"]
        self.assertEqual(len(hormozi_ids), 8)
        self.assertNotIn(removed_id, hormozi_ids)

        # build_search_pages --check confirms zero broken links or drift
        subprocess.run(
            [sys.executable, str(site / "scripts/build_search_pages.py"), "--check"],
            cwd=site,
            check=True,
        )

    def test_upstream_failure_or_truncated_catalog_fails_closed_without_writing(self):
        site = _make_isolated_site(self.tmp_path)
        watched = [
            site / "data/templates-catalog.json",
            site / "data/templates-seo.json",
            site / "templates/index.html",
            site / "sitemap.xml",
        ]
        snapshots = {p: p.read_text(encoding="utf-8") for p in watched}

        # Case 1: Empty templates list
        empty_file = self._write_catalog("empty.json", {"schema_version": 1, "templates": []})
        with self.assertRaises(SystemExit):
            sync_templates.sync(site, catalog_url=empty_file.as_uri(), fallback_url=None)

        # Case 2: Too few templates (e.g. stale 29-item mirror)
        short_cat = self._base_catalog()
        short_cat["templates"] = short_cat["templates"][:29]
        short_file = self._write_catalog("short.json", short_cat)
        with self.assertRaises(SystemExit):
            sync_templates.sync(site, catalog_url=short_file.as_uri(), fallback_url=None)

        # Case 3: Corrupt JSON
        bad_json = self._write_catalog("bad.json", "{not-valid-json")
        with self.assertRaises(SystemExit):
            sync_templates.sync(site, catalog_url=bad_json.as_uri(), fallback_url=None)

        # Case 4: Malicious path traversal ID
        evil_cat = self._base_catalog()
        evil_cat["templates"][0] = copy.deepcopy(evil_cat["templates"][0])
        evil_cat["templates"][0]["id"] = "../etc"
        evil_file = self._write_catalog("evil.json", evil_cat)
        with self.assertRaises(SystemExit):
            sync_templates.sync(site, catalog_url=evil_file.as_uri(), fallback_url=None)

        # Verify byte-for-byte untouched
        for p, before in snapshots.items():
            self.assertEqual(p.read_text(encoding="utf-8"), before, f"{p} was modified on failure")

    def test_fallback_mirror_used_when_primary_fails(self):
        site = _make_isolated_site(self.tmp_path)
        cat = self._base_catalog()
        fallback_file = self._write_catalog("fallback_ok.json", cat)
        missing_primary = (self.tmp_path / "does_not_exist.json").as_uri()

        rc = sync_templates.sync(
            site,
            catalog_url=missing_primary,
            fallback_url=fallback_file.as_uri(),
            dry_run=True,
        )
        self.assertEqual(rc, 0)

    def test_sharded_p2_p3_release_urls_and_520_scale_cap_fallback_at_48(self):
        site = _make_isolated_site(self.tmp_path)
        cat = self._base_catalog()
        cat["updated_at"] = "2026-12-22T12:00:00+00:00"
        base_count = len(cat["templates"])
        max_order = max(int(t.get("order") or 0) for t in cat["templates"])

        # Keep both synthetic shards populated as the live catalog grows past 360 and 520.
        target_total = max(520, base_count + 2)
        shard_boundary = base_count + (target_total - base_count) // 2
        for idx in range(base_count, target_total):
            shard = "templates-catalog-p2" if idx < shard_boundary else "templates-catalog-p3"
            tid = f"shard_style_{idx:04d}"
            order_val = max_order + (idx - base_count) + 1
            cat["templates"].append({
                "id": tid,
                "version": "1.0.0",
                "name": {"zh": f"分片风格 {idx}", "en": f"Shard Style {idx}", "locales": {}},
                "desc": {
                    "zh": f"来自 {shard} 分片发布页的测试模板 #{idx}",
                    "en": f"Sharded template #{idx} served from {shard} release",
                    "locales": {},
                },
                "tags": ["editorial", "captions"],
                "category": "general",
                "collection": "european_editorial",
                "order": order_val,
                "sha256": f"{idx:064x}",
                "download_url": f"https://github.com/zhouxiaoka/autoclip/releases/download/{shard}/{tid}-1.0.0.zip",
                "size_bytes": 240000 + idx,
                "min_app_version": None,
                "author": "AutoClip",
                "featured": False,
                "badge": None,
                "status": "published",
                "target_locales": [],
                "poster_url": f"https://github.com/zhouxiaoka/autoclip/releases/download/{shard}/{tid}-1.0.0.poster.webp",
                "preview_mp4_url": f"https://github.com/zhouxiaoka/autoclip/releases/download/{shard}/{tid}-1.0.0.preview.mp4",
                "preview_webm_url": f"https://github.com/zhouxiaoka/autoclip/releases/download/{shard}/{tid}-1.0.0.preview.webm",
            })

        cat_file = self._write_catalog(f"sharded_{target_total}.json", cat)
        rc = sync_templates.sync(
            site,
            catalog_url=cat_file.as_uri(),
            fallback_url=None,
            min_templates=100,
        )
        self.assertEqual(rc, 0)

        # Verify sharded p2 and p3 URLs survived intact end-to-end into HTML detail pages & data JSON
        p2_id = f"shard_style_{base_count:04d}"
        p3_id = f"shard_style_{target_total - 1:04d}"
        p2_html = (site / f"en/templates/{p2_id}/index.html").read_text(encoding="utf-8")
        p3_html = (site / f"templates/{p3_id}/index.html").read_text(encoding="utf-8")
        self.assertIn(f"/download/templates-catalog-p2/{p2_id}-1.0.0.poster.webp", p2_html)
        self.assertIn(f"/download/templates-catalog-p2/{p2_id}-1.0.0.preview.mp4", p2_html)
        self.assertIn(f"/download/templates-catalog-p3/{p3_id}-1.0.0.poster.webp", p3_html)
        self.assertIn(f"/download/templates-catalog-p3/{p3_id}-1.0.0.preview.mp4", p3_html)

        # Verify FALLBACK_TEMPLATES is strictly capped at 48 on both zh & en gallery pages,
        # leads with curated evergreen flagships (depth_billboard first), and sinks seasonal/trending styles
        for idx_rel in ("templates/index.html", "en/templates/index.html"):
            idx_html = (site / idx_rel).read_text(encoding="utf-8")
            fb_match = re.search(r"const FALLBACK_TEMPLATES = (\[.*?\]);", idx_html, re.DOTALL)
            self.assertIsNotNone(fb_match, f"{idx_rel} missing FALLBACK_TEMPLATES")
            fb_list = json.loads(fb_match.group(1))
            self.assertEqual(len(fb_list), 48)
            self.assertEqual(fb_list[0]["id"], "depth_billboard")
            self.assertTrue(
                all(not sync_templates.is_seasonal_template(t) for t in fb_list[:18]),
                f"{idx_rel} top 18 must be evergreen (no seasonal/trending cards)",
            )
            self.assertIn(f'"numberOfItems": {target_total + 5}', idx_html)

        # Full catalog JSON holds all templates for async LIVE_CATALOG_URL hydration
        synced_cat = json.loads((site / "data/templates-catalog.json").read_text(encoding="utf-8"))
        self.assertEqual(len(synced_cat["templates"]), target_total)

    def test_catalog_tier_auto_upgrades_across_site(self):
        self.assertEqual(sync_templates.catalog_tier_label(280), "100+")
        self.assertEqual(sync_templates.catalog_tier_label(372), "300+")
        self.assertEqual(sync_templates.catalog_tier_label(500), "500+")
        self.assertEqual(sync_templates.catalog_tier_label(1000), "1,000+")

        sample = "内置 300+ 套风格，另有 1,100+ 每日剪辑任务与 3,100+ Forks"
        upgraded = sync_templates.patch_tier_text(sample, 520)
        self.assertIn("500+ 套风格", upgraded)
        self.assertIn("1,100+ 每日剪辑任务", upgraded)
        self.assertIn("3,100+ Forks", upgraded)

        js_sample = (
            'const a=clamp(y/d.size*100+d.h*6,-2,23);'
            'Browse 300+ templates; 浏览 300+ 套风格; '
            '"workflows/style-cloner": "AI Style Cloner y más de 300 plantillas";'
        )
        js_up = sync_templates.patch_folio_js_tier(js_sample, 1024)
        self.assertIn("*100+d.h*6", js_up)
        self.assertIn("Browse 1,000+ templates", js_up)
        self.assertIn("浏览 1,000+ 套风格", js_up)
        self.assertIn("más de 1,000 plantillas", js_up)


if __name__ == "__main__":
    unittest.main()
