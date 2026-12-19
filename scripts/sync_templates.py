#!/usr/bin/env python3
"""自动同步 AutoClip 全量模板库（catalog.json）到官网静态页面与 SEO 数据。

默认拉取主源 GitHub Release `templates-catalog/catalog.json`，拉取失败或校验不通过时
自动兜底腾讯云 COS 镜像。严格 fail-closed：上游异常、JSON 损坏、模板数低于阈值
（默认 100）或字段缺失时直接非 0 退出，不修改任何文件。

增量同步策略：
  1. 覆盖更新 `data/templates-catalog.json`；
  2. 增量同步 `data/templates-seo.json`：
     - 完整保留 5 套 built-in 与所有已有精修 SEO 文案，仅更新版本、媒体 URL、
       size_bytes 等技术字段；
     - 对线上新增的任意云端模板自动生成符合全站规范的双语 SEO 条目；
     - 若上游下架某云端模板，同步移除并修复其它模板的 `related` 与合集引用，
       并安全清理孤儿详情目录（绝不删除 5 套 built-in 与精选合集页）；
  3. 同步更新 `templates/index.html` 的 `FALLBACK_TEMPLATES`、目录链接与双语 `COPY`；
  4. 同步更新 `sitemap.xml` 中的模板详情 URL 与 `lastmod`；
  5. 调用 `scripts/build_search_pages.py` 重建全部双语详情页、`en/templates/index.html`
     与精选合集页。

用法：
    python3 scripts/sync_templates.py
    python3 scripts/sync_templates.py --dry-run
    python3 scripts/sync_templates.py --check
    python3 scripts/sync_templates.py --catalog-url file:///path/to/catalog.json
"""

from __future__ import annotations

import argparse
import copy
import datetime as dt
import html as html_lib
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

PRIMARY_CATALOG_URL = (
    "https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/catalog.json"
)
FALLBACK_CATALOG_URL = (
    "https://autoclip-config-1311545920.cos.ap-shanghai.myqcloud.com/templates-catalog/catalog.json"
)
SITE = "https://autoclip.tv/"
DEFAULT_MIN_TEMPLATES = 100
FALLBACK_TEMPLATES_LIMIT = 48
BUILTIN_IDS = frozenset({"editorial", "street", "news", "cinema", "classic"})
SAFE_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{1,63}$")
TIER_LABEL_RE = re.compile(r"(?<![\d,])(?:100|300|500|1,000)\+")
TIER_COPY_FILES: tuple[str, ...] = (
    "llms.txt",
    "llms-full.txt",
    "index.html",
    "assets/folio/translations.js",
    "features/style-cloner/index.html",
    "use-cases/podcast/index.html",
    "use-cases/course/index.html",
    "wrapped/index.html",
    "scripts/build_template_pages.py",
)


def catalog_tier_label(count: int) -> str:
    """将云端模板总数映射为对外宣传的自动演进档位（300+ / 500+ / 1,000+）。"""
    if count >= 1000:
        return "1,000+"
    if count >= 500:
        return "500+"
    if count >= 300:
        return "300+"
    return "100+"


def patch_tier_text(text: str, count: int) -> str:
    tier = catalog_tier_label(count)
    return TIER_LABEL_RE.sub(tier, text)


def patch_folio_js_tier(text: str, count: int) -> str:
    tier = catalog_tier_label(count)
    num = tier.rstrip("+")
    tier_pat = r"(?:34|100|300|500|1,000)\+"
    num_pat = r"(?:34|100|300|500|1,000)"
    text = re.sub(rf"(Browse ){tier_pat}( templates)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(浏览 ){tier_pat}( 套风格)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(AI Style Cloner & ){tier_pat}( Templates)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(AI Style Cloner y más de ){num_pat}( plantillas)", rf"\g<1>{num}\2", text)
    text = re.sub(rf"(Cloneur de style IA et ){tier_pat}( modèles)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(AI Style Cloner ＆ ){num_pat}(種類以上のテンプレート)", rf"\g<1>{num}\2", text)
    text = re.sub(rf"(AI 스타일 클로너 및 ){tier_pat}( 템플릿)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(AI Style Cloner e ){tier_pat}( Templates)", rf"\g<1>{tier}\2", text)
    text = re.sub(rf"(AI Style Cloner и ){tier_pat}( шаблона)", rf"\g<1>{tier}\2", text)
    return text

# 首屏默认策展标杆（常青旗舰混排：3D 景深 / 杂志 / 播客 / 知识 / 电影 / 游戏 / 极简）
CURATED_EVERGREEN_IDS: tuple[str, ...] = (
    "depth_billboard",
    "magazine_issue",
    "podcast_dark",
    "highlight_note",
    "editorial_serif",
    "streamer_pip",
    "depth_zen",
    "dialogue_turns",
    "cinema_letterbox",
    "bilingual_focus",
    "clean_pill",
    "blueprint_demo",
    "the_record",
    "after_hours",
    "postmarked",
    "depth_neon_glow",
    "ink_loop",
    "silver_frame",
)
CURATED_EVERGREEN_RANK: dict[str, int] = {
    tid: idx for idx, tid in enumerate(CURATED_EVERGREEN_IDS)
}
SEASONAL_KEYWORDS_RE = re.compile(
    r"(christmas|xmas|noel|new[_ -]?year|december|winter|holiday|santa|confetti|carol|"
    r"eve_in_gold|gilded_eve|mulled_wine|solstice_tree|midnight_chimes|january_leaf|"
    r"frosted_carol|evergreen_foil|snow_|christmas_|圣诞|新年|跨年|冬日|雪夜|节日)",
    re.IGNORECASE,
)


def is_seasonal_template(ct: dict) -> bool:
    if str(ct.get("collection") or "").lower() == "trending":
        return True
    hay = " ".join(
        [
            str(ct.get("id") or ""),
            str((ct.get("name") or {}).get("zh") or ""),
            str((ct.get("name") or {}).get("en") or ""),
            str((ct.get("desc") or {}).get("zh") or ""),
            str((ct.get("desc") or {}).get("en") or ""),
            " ".join(str(x) for x in (ct.get("tags") or [])),
        ]
    )
    return bool(SEASONAL_KEYWORDS_RE.search(hay))


def curated_sort_key(ct: dict) -> tuple[int, int, int, str]:
    """Curated Evergreen First:
      tier 0 = 18 curated evergreen flagships in exact showcase order
      tier 1 = all remaining evergreen (non-seasonal, non-trending) styles by -order
      tier 2 = trending & seasonal/holiday styles sunk to the tail of the All feed
    """
    tid = str(ct.get("id") or "")
    if tid in CURATED_EVERGREEN_RANK:
        return (0, CURATED_EVERGREEN_RANK[tid], 0, tid)
    tier = 2 if is_seasonal_template(ct) else 1
    return (tier, 0, -int(ct.get("order") or 0), tid)

# 精选合集页面用于兜底补齐被下架模板的匹配规则
COLLECTION_MATCHERS: dict[str, tuple[set[str], set[str]]] = {
    "templates/hormozi-captions/": (
        {"general", "knowledge"},
        {"viral", "captions", "kinetic", "hook", "notes", "bold", "speech"},
    ),
    "templates/podcast-interview/": (
        {"podcast", "interview"},
        {"podcast", "interview", "speakers", "quote", "editorial", "bilingual"},
    ),
    "templates/gaming-streamer/": (
        {"gaming"},
        {"gaming", "livestream", "split-screen", "reaction", "arcade", "sports"},
    ),
    "templates/screencast-tutorial/": (
        {"knowledge", "general"},
        {"tutorial", "screencast", "software", "demo", "review", "product", "bilingual"},
    ),
}

CATEGORY_META = {
    "podcast": {
        "zh": "播客访谈",
        "en": "Podcast & interview",
        "use_case": "use-cases/podcast/",
        "safe_area": "tiktok",
        "framing": "window",
        "needs_face": True,
        "fonts": ["Space Grotesk", "Noto Sans CJK SC"],
    },
    "interview": {
        "zh": "人物对谈",
        "en": "Interview & dialogue",
        "use_case": "use-cases/podcast/",
        "safe_area": "xiaohongshu",
        "framing": "window",
        "needs_face": True,
        "fonts": ["Instrument Serif", "Noto Sans CJK SC"],
    },
    "gaming": {
        "zh": "游戏与直播切片",
        "en": "Gaming & livestream",
        "use_case": "features/game-streams/",
        "safe_area": "tiktok",
        "framing": "full_face",
        "needs_face": True,
        "fonts": ["Space Grotesk", "Noto Sans CJK SC"],
    },
    "knowledge": {
        "zh": "知识科普与演示",
        "en": "Knowledge & tutorial",
        "use_case": "use-cases/course/",
        "safe_area": "xiaohongshu",
        "framing": "window",
        "needs_face": False,
        "fonts": ["Space Grotesk", "Noto Sans CJK SC"],
    },
    "general": {
        "zh": "通用短视频",
        "en": "Editorial & creator short",
        "use_case": "guides/first-clips/",
        "safe_area": "tiktok",
        "framing": "full_face",
        "needs_face": True,
        "fonts": ["Space Grotesk", "Noto Sans CJK SC"],
    },
}


def fail(message: str) -> None:
    raise SystemExit(message)


def site_root_from(start: Path) -> Path:
    for candidate in (start, *start.parents):
        if (candidate / "index.html").is_file() and (candidate / "data/templates-seo.json").is_file():
            return candidate
    fail("找不到官网根目录（需要 index.html 与 data/templates-seo.json）")


def collection_slugs_from(growth_content: dict) -> set[str]:
    slugs: set[str] = set()
    for route, item in growth_content.items():
        if route.startswith("templates/") and item.get("kind") == "collection":
            slug = route.removeprefix("templates/").strip("/")
            if slug:
                slugs.add(slug)
    return slugs


def _load_json_source(source: str, opener=None) -> dict:
    if source.startswith(("http://", "https://", "file://")):
        req = urllib.request.Request(
            source,
            headers={
                "Accept": "application/json",
                "User-Agent": "autoclip-intro-sync",
                "Cache-Control": "no-cache",
            },
        )
        token = os.getenv("GITHUB_TOKEN") or os.getenv("GH_TOKEN")
        if token and source.startswith("https://github.com/"):
            req.add_header("Authorization", f"Bearer {token}")
        with (opener or urllib.request.urlopen)(req, timeout=30) as resp:
            return json.load(resp)
    path = Path(source)
    return json.loads(path.read_text(encoding="utf-8"))


def validate_catalog(
    payload: object,
    *,
    min_templates: int = DEFAULT_MIN_TEMPLATES,
    reserved_ids: set[str] | frozenset[str] = BUILTIN_IDS,
) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("catalog payload must be a JSON object")
    templates = payload.get("templates")
    if not isinstance(templates, list):
        raise ValueError("catalog payload missing 'templates' list")
    if len(templates) < min_templates:
        raise ValueError(
            f"catalog contains only {len(templates)} templates (minimum required: {min_templates})"
        )

    seen: set[str] = set()
    cleaned_templates: list[dict] = []
    for idx, item in enumerate(templates):
        if not isinstance(item, dict):
            raise ValueError(f"template[{idx}] is not an object")
        tid = item.get("id")
        if not isinstance(tid, str) or not SAFE_ID_RE.fullmatch(tid):
            raise ValueError(f"template[{idx}] has invalid id: {tid!r}")
        if tid in seen:
            raise ValueError(f"duplicate template id: {tid}")
        if tid in reserved_ids:
            raise ValueError(f"template id collides with reserved route: {tid}")
        seen.add(tid)

        version = item.get("version")
        if not isinstance(version, str) or not version.strip():
            raise ValueError(f"template {tid} missing valid version")

        name = item.get("name")
        desc = item.get("desc")
        if not isinstance(name, dict) or not str(name.get("zh") or "").strip() or not str(name.get("en") or "").strip():
            raise ValueError(f"template {tid} missing bilingual name.zh/en")
        if not isinstance(desc, dict) or not str(desc.get("zh") or "").strip() or not str(desc.get("en") or "").strip():
            raise ValueError(f"template {tid} missing bilingual desc.zh/en")

        for url_field in ("poster_url", "preview_mp4_url"):
            u = item.get(url_field)
            if not isinstance(u, str) or not u.startswith("https://"):
                raise ValueError(f"template {tid} missing valid https {url_field}")

        cleaned_templates.append(item)

    result = dict(payload)
    result["templates"] = cleaned_templates
    return result


def fetch_catalog(
    primary_url: str = PRIMARY_CATALOG_URL,
    fallback_url: str | None = FALLBACK_CATALOG_URL,
    *,
    min_templates: int = DEFAULT_MIN_TEMPLATES,
    reserved_ids: set[str] | frozenset[str] = BUILTIN_IDS,
    opener=None,
) -> tuple[dict, str]:
    candidates = [primary_url]
    if fallback_url and fallback_url != primary_url:
        candidates.append(fallback_url)

    errors: list[str] = []
    for url in candidates:
        try:
            payload = _load_json_source(url, opener=opener)
            validated = validate_catalog(
                payload,
                min_templates=min_templates,
                reserved_ids=reserved_ids,
            )
            return validated, url
        except (urllib.error.URLError, TimeoutError, OSError, json.JSONDecodeError, ValueError) as exc:
            errors.append(f"{url}: {exc}")

    fail("无法获取合法的模板目录，页面保持原样：\n  - " + "\n  - ".join(errors))


def _is_depth_template(ct: dict) -> bool:
    tags = {str(t).lower() for t in (ct.get("tags") or [])}
    return "depth" in tags or str(ct.get("id", "")).startswith("depth_")


def _infer_framing(ct: dict) -> str:
    tags = {str(t).lower() for t in (ct.get("tags") or [])}
    desc_all = f"{ct['desc']['zh']} {ct['desc']['en']}".lower()
    if any(k in desc_all for k in ("横屏", "宽银幕", "wide", "landscape", "16:9", "screencast", "desktop")):
        return "window"
    if any(k in tags for k in ("screencast", "tutorial", "podcast", "interview", "comparison")):
        return "window"
    return CATEGORY_META.get(ct.get("category") or "general", CATEGORY_META["general"])["framing"]


def _pick_related(
    target: dict,
    candidates: list[dict],
    count: int = 4,
) -> list[str]:
    tid = target["id"]
    cat = target.get("category") or "general"
    tags = {str(x).lower() for x in (target.get("tags") or [])}
    is_depth = _is_depth_template(target)

    scored: list[tuple[int, int, str]] = []
    for c in candidates:
        cid = c["id"]
        if cid == tid:
            continue
        score = 0
        if c.get("category") == cat:
            score += 4
        ctags = {str(x).lower() for x in (c.get("tags") or [])}
        score += 3 * len(tags & ctags)
        if is_depth and _is_depth_template(c):
            score += 6
        if c.get("source") == "catalog":
            score += 1
        scored.append((-score, int(c.get("order") or 999), cid))
    scored.sort()
    return [cid for _, _, cid in scored[:count]]


def _sanitize_text(text: str) -> str:
    # 防止上游描述偶发出现违禁词（如 ONNX），统一替换为中性描述
    return re.sub(r"\bONNX\b", "local", text, flags=re.IGNORECASE).strip()


def generate_seo_entry(ct: dict, all_candidates: list[dict]) -> dict:
    """为线上新增云端模板生成自然克制、结构完整、标题唯一的双语 SEO 条目。"""
    tid = ct["id"]
    zh_name = _sanitize_text(ct["name"]["zh"])
    en_name = _sanitize_text(ct["name"]["en"])
    zh_desc = _sanitize_text(ct["desc"]["zh"])
    en_desc = _sanitize_text(ct["desc"]["en"])
    category = str(ct.get("category") or "general")
    tags = [str(t) for t in (ct.get("tags") or [])]
    cat_info = CATEGORY_META.get(category, CATEGORY_META["general"])
    is_depth = _is_depth_template(ct)
    framing = _infer_framing(ct)

    tag_hint_zh = "、".join(tags[:3]) if tags else cat_info["zh"]
    tag_hint_en = ", ".join(tags[:3]) if tags else cat_info["en"].lower()

    framing_zh = (
        "居中 16:9 完整横屏窗口（保留主画面与讲者信息不被裁切）"
        if framing == "window"
        else "9:16 全屏竖屏构图（自动避让人物面部与平台交互区）"
    )
    framing_en = (
        "centered 16:9 widescreen window (keeping wide footage and UI uncropped)"
        if framing == "window"
        else "9:16 full-bleed vertical framing with face-safe caption placement"
    )
    depth_note_zh = "并启用本地 3 层人像景深分层，让主标题自然落在人物后方。" if is_depth else "所有文字排版与动效均在本机以 30fps 确定性渲染，无云端排队与水印。"
    depth_note_en = (
        " Local 3-layer subject segmentation places display typography cleanly behind the speaker."
        if is_depth
        else " Typography and motion render deterministically at 30fps on your own computer with zero watermarks."
    )

    if category == "gaming":
        best_zh = [
            f"游戏直播高光、Twitch VOD 与 OBS 本地录屏切片（匹配 {zh_name} 视觉节奏）",
            "需要快速突出操作瞬间、主播反应与节奏字幕的竖屏短视频",
            "希望免月费、在本机直接渲染 1080×1920 无水印成片的游戏创作者",
        ]
        avoid_zh = [
            "节奏舒缓的长篇访谈或播客对话（建议改用 podcast_dark 或 dialogue_turns）",
            "以大段代码或表格演示为主的软件教程（建议改用 blueprint_demo 或 key_press）",
        ]
        best_en = [
            f"Gaming highlights, Twitch VODs, and local OBS recordings suited to {en_name}",
            "Fast-paced vertical reaction clips that need clear focal captions",
            "Streamers rendering 1080×1920 watermark-free clips locally without monthly caps",
        ]
        avoid_en = [
            "Calm long-form interviews or sit-down podcasts (try podcast_dark or dialogue_turns)",
            "Detailed desktop software walkthroughs with fine UI text (try blueprint_demo or key_press)",
        ]
    elif category in ("podcast", "interview"):
        best_zh = [
            f"播客对谈、人物专访与观点拆解短视频（突出「{zh_name}」版式气质）",
            "中英双语播客搬运、跨语言知识分享与圆桌讨论片段",
            "重视信息层次与字幕可读性、希望一键出片并可导出 NLE 精剪的创作者",
        ]
        avoid_zh = [
            "高密度游戏操作或夸张恶搞反转短片（建议改用 streamer_pip 或 meme_setup）",
            "需要超大跳动字幕主导全屏的快节奏街采（建议改用 yellow_sans_hook 或 red_white_kinetic）",
        ]
        best_en = [
            f"Podcast episodes, founder interviews, and commentary clips framed with {en_name}",
            "Bilingual clips pairing original speech with synced translated subtitles",
            "Creators who want clean local renders plus native CapCut, Premiere Pro, or DaVinci exports",
        ]
        avoid_en = [
            "High-chaos gaming highlights or meme edits (try streamer_pip or meme_setup)",
            "Ultra-loud street-interview hooks where oversized kinetic words dominate (try yellow_sans_hook)",
        ]
    elif category == "knowledge":
        best_zh = [
            f"干货口播、课程切片、工具评测与科普讲解（{zh_desc}）",
            "需要清晰呈现关键词重点、双语字幕或横屏演示画面的知识内容",
            "使用本地 Whisper / SenseVoice 字幕并希望批量稳定出片的讲师与创作者",
        ]
        avoid_zh = [
            "纯情绪氛围类旅行慢剪或胶片 Vlog（建议改用 after_hours 或 postmarked）",
            "需要双路直播画中画的游戏高光剪辑（建议改用 streamer_pip 或 streamer_split）",
        ]
        best_en = [
            f"Tutorials, explainers, courses, and tech breakdowns ({en_desc})",
            "Knowledge clips that rely on readable phrasing, emphasis cues, or uncropped 16:9 visuals",
            "Educators batch-rendering consistent local clips with Whisper / SenseVoice captions",
        ]
        avoid_en = [
            "Mood-driven cinema vlogs or quiet travel diaries (try after_hours or postmarked)",
            "Dual-camera gaming streams that need a floating facecam (try streamer_pip or streamer_split)",
        ]
    else:
        best_zh = [
            f"适配「{zh_name}」风格的个人观点、主题叙事与短视频切片（{zh_desc}）",
            "希望在抖音、小红书、TikTok、Reels 与 YouTube Shorts 保持统一视觉识别的创作者",
            "偏好本地开源工作流、支持 CLI / Agent 批量出片与原生 NLE 工程导出的团队",
        ]
        avoid_zh = [
            "需要双人横屏同框的播客访谈（建议改用 dialogue_turns 或 podcast_dark）",
            "以游戏实况画中画为主的直播切片（建议改用 streamer_pip 或 streamer_split）",
        ]
        best_en = [
            f"Creator shorts, commentary, and visual storytelling built around {en_name} ({en_desc})",
            "Consistent publishing across TikTok, YouTube Shorts, Reels, Douyin, and Xiaohongshu",
            "Creators who prefer local open-source rendering with CLI automation and native NLE exports",
        ]
        avoid_en = [
            "Wide two-speaker interviews that require an uncropped 16:9 frame (try dialogue_turns or podcast_dark)",
            "Twitch or OBS gameplay highlights needing a dedicated facecam window (try streamer_pip)",
        ]

    min_ver = ct.get("min_app_version")
    ver_tip_zh = (
        f"请确保 AutoClip 桌面端已升级至 v{min_ver} 或更高版本后再拉取该模板。"
        if min_ver
        else "在 AutoClip 桌面端模板库点击即可热更新安装，或通过 CLI 参数 --template 直接调用。"
    )
    ver_tip_en = (
        f"Make sure AutoClip Desktop is on v{min_ver} or newer before installing this style."
        if min_ver
        else "Install with one click from AutoClip Desktop's template library or pass --template in CLI."
    )

    specs = {
        "canvas": "1080×1920 · 30fps (9:16)",
        "motion_runtime": "canvas",
        "framing": framing,
        "zoom_mode": "creep",
        "subject_layer": is_depth,
        "needs_face": cat_info["needs_face"],
        "safe_area": cat_info["safe_area"],
        "font_px": 42 if framing == "full_face" else 34,
        "paging_mode": "phrase",
        "bilingual_align": "synced",
        "hook_top": 180 if framing == "full_face" else 220,
        "sub_top": 1350,
        "head_zone": [260, 1080] if framing == "full_face" else [656, 1264],
        "fonts": list(cat_info["fonts"]),
        "variables": [],
    }

    return {
        "id": tid,
        "source": "catalog",
        "name": {"zh": zh_name, "en": en_name},
        "short_desc": {"zh": zh_desc, "en": en_desc},
        "version": str(ct["version"]),
        "min_app_version": min_ver,
        "category": category,
        "tags": tags,
        "order": int(ct.get("order") or 999),
        "poster_url": ct["poster_url"],
        "preview_mp4_url": ct["preview_mp4_url"],
        "preview_webm_url": ct.get("preview_webm_url") or "",
        "download_url": ct.get("download_url") or "",
        "size_bytes": ct.get("size_bytes"),
        "specs": specs,
        "related": _pick_related(ct, all_candidates, count=4),
        "use_case_link": cat_info["use_case"],
        "zh": {
            "seo_title": f"{zh_name}（{en_name} / {tid}）免费{cat_info['zh']}模板 | AutoClip",
            "meta_desc": f"AutoClip 免费开源{cat_info['zh']}模板「{zh_name}（{tid}）」：{zh_desc}。支持本机 1080×1920 无水印渲染、CLI 一键调用与原生 NLE 时间轴导出。",
            "h1": f"{zh_name}（{en_name}）· {cat_info['zh']}模板",
            "lede": f"{zh_desc}。作为 AutoClip 官方热更新开源风格库成员，支持本机 30fps 确定性渲染，零水印、免订阅，并支持导出原生剪映、Premiere Pro、DaVinci Resolve 与 Final Cut Pro 工程。",
            "design_breakdown": f"「{zh_name}（{tid}）」面向{cat_info['zh']}场景（标签：{tag_hint_zh}），采用 1080×1920 30fps 画幅与{framing_zh}，核心视觉表现为：{zh_desc}。{depth_note_zh}",
            "best_for": best_zh,
            "avoid_when": avoid_zh,
            "tuning_tips": [
                ver_tip_zh,
                f"命令行批处理可直接运行 autoclip run <video_or_url> --template {tid}，与桌面端渲染结果完全一致。",
                "若需在成片上进一步微调断句或镜头切换，可在免费开源版中直接导出原生 NLE 时间轴工程二次精剪。",
            ],
            "faq": [
                [
                    f"「{zh_name}（{tid}）」模板收费或带水印吗？",
                    "不收费、无水印。AutoClip 及官方热更新风格库均基于 MIT 开源协议免费提供，渲染全程在你的本机完成。",
                ],
                [
                    f"如何在桌面端或 CLI 中使用 {tid}？",
                    f"在 AutoClip 桌面端风格库搜索「{zh_name}」点击套用即可；使用 CLI 或 Agent 自动化时，只需在命令中添加 --template {tid}。",
                ],
            ],
        },
        "en": {
            "seo_title": f"{en_name} ({tid}) Free {cat_info['en']} Video Template | AutoClip",
            "meta_desc": f"Free open-source {cat_info['en'].lower()} style {en_name} ({tid}) for AutoClip: {en_desc}. Render locally at 1080×1920 with zero watermarks and native NLE exports.",
            "h1": f"{en_name} — {cat_info['en']} Video Template",
            "lede": f"{en_desc}. Ships in AutoClip's hot-updatable MIT open-source style library for deterministic 30fps local rendering with zero watermarks and native CapCut, Premiere Pro, DaVinci Resolve, and Final Cut Pro timeline exports.",
            "design_breakdown": f"{en_name} ({tid}) is built for {cat_info['en'].lower()} clips ({tag_hint_en}). It renders at 1080×1920 30fps using a {framing_en}, centered on its signature treatment: {en_desc}.{depth_note_en}",
            "best_for": best_en,
            "avoid_when": avoid_en,
            "tuning_tips": [
                ver_tip_en,
                f"For repeatable batch runs or AI agent workflows, invoke autoclip run <video_or_url> --template {tid}.",
                "Need frame-level caption edits after auto-clipping? Export the native CapCut, Premiere Pro, DaVinci Resolve, or Final Cut Pro project directly from AutoClip.",
            ],
            "faq": [
                [
                    f"Is the {en_name} ({tid}) template free and watermark-free?",
                    "Yes. AutoClip and its continuously updated official style library are MIT open-source and render locally on your computer with zero watermarks or minute caps.",
                ],
                [
                    f"How do I apply {tid} in AutoClip Desktop or CLI?",
                    f"Pick {en_name} directly inside AutoClip Desktop's template gallery, or pass --template {tid} when running AutoClip from the CLI or MCP.",
                ],
            ],
        },
    }


def _catalog_day(catalog: dict) -> str:
    raw = str(catalog.get("updated_at") or "")
    if re.match(r"^\d{4}-\d{2}-\d{2}", raw):
        return raw[:10]
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")


def sync_seo_document(
    existing_seo: dict,
    catalog: dict,
) -> tuple[dict, dict]:
    """增量同步 templates-seo.json，返回 (new_seo_doc, stats)。"""
    builtins = [copy.deepcopy(t) for t in existing_seo["templates"] if t.get("source") == "builtin"]
    existing_cat = {
        t["id"]: t for t in existing_seo["templates"] if t.get("source") == "catalog"
    }
    upstream_list = catalog["templates"]
    upstream_ids = {t["id"] for t in upstream_list}

    # 为自动挑选 related 准备完整候选列表（builtins + 上游 catalog）
    all_candidates: list[dict] = list(builtins)
    for ct in upstream_list:
        all_candidates.append({
            "id": ct["id"],
            "source": "catalog",
            "category": ct.get("category") or "general",
            "tags": ct.get("tags") or [],
            "order": ct.get("order") or 999,
        })

    added_ids: list[str] = []
    updated_ids: list[str] = []
    removed_ids = sorted(set(existing_cat) - upstream_ids)

    synced_catalog: list[dict] = []
    tech_fields = (
        "version",
        "min_app_version",
        "category",
        "tags",
        "order",
        "poster_url",
        "preview_mp4_url",
        "preview_webm_url",
        "download_url",
        "size_bytes",
    )

    for ct in upstream_list:
        tid = ct["id"]
        if tid in existing_cat:
            entry = copy.deepcopy(existing_cat[tid])
            changed_this = False
            for field in tech_fields:
                new_val = ct.get(field)
                if field in ("preview_webm_url", "download_url") and new_val is None:
                    new_val = ""
                if field == "size_bytes" and new_val is None:
                    continue
                if entry.get(field) != new_val:
                    entry[field] = new_val
                    changed_this = True
            new_name = {"zh": ct["name"]["zh"], "en": ct["name"]["en"]}
            if entry.get("name") != new_name:
                entry["name"] = new_name
                changed_this = True
            new_desc = {"zh": ct["desc"]["zh"], "en": ct["desc"]["en"]}
            if entry.get("short_desc") != new_desc:
                entry["short_desc"] = new_desc
                changed_this = True
            if changed_this:
                updated_ids.append(tid)
            synced_catalog.append(entry)
        else:
            added_ids.append(tid)
            synced_catalog.append(generate_seo_entry(ct, all_candidates))

    merged = builtins + synced_catalog
    active_ids = {t["id"] for t in merged}

    # 修复任意因下架而断裂的 related 引用
    for entry in merged:
        rel = [rid for rid in (entry.get("related") or []) if rid in active_ids and rid != entry["id"]]
        if len(rel) < 4:
            for cand in _pick_related(entry, merged, count=8):
                if cand not in rel and cand != entry["id"]:
                    rel.append(cand)
                if len(rel) == 4:
                    break
            entry["related"] = rel

    day = _catalog_day(catalog)
    meaningful_change = bool(added_ids or removed_ids or updated_ids)
    updated_date = day if meaningful_change else existing_seo.get("updated", day)

    new_doc = {
        "updated": updated_date,
        "templates": merged,
    }
    stats = {
        "added": added_ids,
        "removed": removed_ids,
        "updated": updated_ids,
        "day": day,
    }
    return new_doc, stats


def heal_collections(growth_content: dict, seo_doc: dict) -> tuple[dict, list[str]]:
    """确保 4 个精选合集页引用的 template_ids 全部存在于活跃模板集合中。"""
    updated = copy.deepcopy(growth_content)
    active_by_id = {t["id"]: t for t in seo_doc["templates"]}
    catalog_entries = [t for t in seo_doc["templates"] if t["source"] == "catalog"]
    healed: list[str] = []

    for route, item in updated.items():
        tids = item.get("template_ids")
        if not tids:
            continue
        missing = [tid for tid in tids if tid not in active_by_id]
        if not missing:
            continue
        cats, tags = COLLECTION_MATCHERS.get(route, ({"general"}, set()))
        kept = [tid for tid in tids if tid in active_by_id]
        target_len = len(tids)

        scored: list[tuple[int, int, str]] = []
        for entry in catalog_entries:
            cid = entry["id"]
            if cid in kept:
                continue
            score = 0
            if entry.get("category") in cats:
                score += 4
            etags = {str(x).lower() for x in (entry.get("tags") or [])}
            score += 3 * len(tags & etags)
            scored.append((-score, int(entry.get("order") or 999), cid))
        scored.sort()
        for _, _, cid in scored:
            if len(kept) >= target_len:
                break
            kept.append(cid)
        item["template_ids"] = kept
        healed.append(route)

    return updated, healed


def patch_templates_index(html_text: str, catalog: dict, seo_doc: dict) -> str:
    """刷新 templates/index.html 中的 FALLBACK_TEMPLATES、完整目录导航与双语 COPY。"""
    cat_list = catalog["templates"]
    seo_by_id = {t["id"]: t for t in seo_doc["templates"]}
    cat_count = len(cat_list)
    depth_count = sum(1 for t in cat_list if _is_depth_template(t))
    bv_count = sum(
        1 for t in cat_list
        if seo_by_id.get(t["id"], {}).get("specs", {}).get("variables")
    )

    dir_cat_zh = (
        f"云端热更新风格库（当前 {cat_count} 套 · 持续更新，含 {bv_count} 款品牌变量旗舰与 {depth_count} 款 3 层人像景深）"
    )
    dir_cat_en = (
        f"Hot-updatable cloud library ({cat_count} live · continuously updated, including {bv_count} Brand-Variable flagships & {depth_count} 3-layer depth)"
    )

    # 1. 更新 <h3 data-i="dir.catalog">...</h3>
    new_html, n1 = re.subn(
        r'(<h3 data-i="dir\.catalog">)[^<]*(</h3>)',
        lambda m: f"{m.group(1)}{html_lib.escape(dir_cat_zh)}{m.group(2)}",
        html_text,
        count=1,
    )
    if n1 != 1:
        fail("templates/index.html 缺少 <h3 data-i=\"dir.catalog\">，中止更新")

    # 2. 更新 <nav class="tpl-dir-list" aria-label="Catalog templates">...</nav>
    nav_lines = [
        f'        <a href="{html_lib.escape(t["id"], quote=True)}/"><strong data-i="dir.t.{html_lib.escape(t["id"], quote=True)}">{html_lib.escape(t["name"]["zh"])}</strong><span>{html_lib.escape(t["id"])}</span></a>'
        for t in cat_list
    ]
    nav_block = "\n".join(nav_lines)
    new_html, n2 = re.subn(
        r'(<nav class="tpl-dir-list" aria-label="Catalog templates">\n)[\s\S]*?(\n\s*</nav>)',
        lambda m: f"{m.group(1)}{nav_block}{m.group(2)}",
        new_html,
        count=1,
    )
    if n2 != 1:
        fail("templates/index.html 缺少 Catalog templates 导航容器，中止更新")

    # 3. 更新 const FALLBACK_TEMPLATES = [...];（按常青策展优先排序，仅内联前 48 套防 HTML 体积爆炸）
    fallback_slice = sorted(cat_list, key=curated_sort_key)[:FALLBACK_TEMPLATES_LIMIT]
    fallback_json = json.dumps(fallback_slice, ensure_ascii=False).replace("</", "<\\/")
    new_html, n3 = re.subn(
        r"const FALLBACK_TEMPLATES = \[.*?\];",
        lambda _: f"const FALLBACK_TEMPLATES = {fallback_json};",
        new_html,
        count=1,
        flags=re.DOTALL,
    )
    if n3 != 1:
        fail("templates/index.html 缺少 const FALLBACK_TEMPLATES 数组，中止更新")

    # 4. 更新 COPY.zh 与 COPY.en 中的 "dir.catalog" 和所有 "dir.t.<id>"
    builtins = [t for t in seo_doc["templates"] if t["source"] == "builtin"]
    ordered_all = builtins + [seo_by_id[t["id"]] for t in cat_list]

    def _build_tail(lang: str) -> str:
        cat_label = dir_cat_zh if lang == "zh" else dir_cat_en
        pairs = [f'"dir.catalog": {json.dumps(cat_label, ensure_ascii=False)}']
        for item in ordered_all:
            pairs.append(
                f'"dir.t.{item["id"]}": {json.dumps(item["name"][lang], ensure_ascii=False)}'
            )
        return ", ".join(pairs)

    for lang in ("zh", "en"):
        tail = _build_tail(lang)
        pattern = r'"dir\.catalog": "[^"]*"(?:, "dir\.t\.[a-z0-9_-]+": "(?:[^"\\]|\\.)*")+'
        # zh appears first, en appears second inside COPY
        matches = list(re.finditer(pattern, new_html))
        if len(matches) != 2:
            fail(f"templates/index.html 中 COPY 的 dir.catalog/dir.t.* 区块数量异常（{len(matches)}），中止更新")
        m = matches[0] if lang == "zh" else matches[1]
        new_html = new_html[: m.start()] + tail + new_html[m.end() :]

    return new_html


def patch_sitemap(
    sitemap_text: str,
    seo_doc: dict,
    collection_slugs: set[str],
    stats: dict,
) -> str:
    """增量同步 sitemap.xml 的模板详情 URL 与 lastmod，保持其它 URL 原样。"""
    active_ids = [t["id"] for t in seo_doc["templates"]]
    active_set = set(active_ids)
    changed_ids = set(stats["added"]) | set(stats["updated"])
    any_change = bool(stats["added"] or stats["removed"] or stats["updated"])
    day = stats["day"]

    url_block_re = re.compile(
        r"  <url>\n    <loc>(https://autoclip\.tv/[^<]+)</loc>\n    <lastmod>([^<]+)</lastmod>\n  </url>\n"
    )
    tpl_detail_re = re.compile(r"^https://autoclip\.tv/(?:en/)?templates/([a-z0-9_-]+)/$")

    blocks: list[tuple[str, str, str]] = []  # (loc, lastmod, raw_block)
    existing_locs: set[str] = set()
    last_tpl_idx = -1

    # 检查是否存在未被匹配的非空行（保留头尾）
    matches = list(url_block_re.finditer(sitemap_text))
    if not matches:
        fail("sitemap.xml 结构无法识别，中止更新")

    header = sitemap_text[: matches[0].start()]
    footer = sitemap_text[matches[-1].end() :]

    # 保留原始 block 之间的空行（例如 collection 后与 blog 之间的空行）
    gaps: list[str] = []
    for i, m in enumerate(matches):
        loc, lastmod = m.group(1), m.group(2)
        gap_before = sitemap_text[matches[i - 1].end() : m.start()] if i > 0 else ""

        dm = tpl_detail_re.match(loc)
        if dm:
            slug = dm.group(1)
            if slug not in collection_slugs:
                if slug not in active_set:
                    # 下架云端模板：从 sitemap 移除
                    continue
                if slug in changed_ids:
                    lastmod = day
                last_tpl_idx = len(blocks)

        if any_change and loc in (f"{SITE}templates/", f"{SITE}en/templates/"):
            lastmod = day

        raw = f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{lastmod}</lastmod>\n  </url>\n"
        blocks.append((loc, lastmod, raw))
        gaps.append(gap_before)
        existing_locs.add(loc)

    # 插入新增模板的中英双语 URL（紧跟在已有模板详情末尾）
    new_entries: list[tuple[str, str, str]] = []
    for tid in active_ids:
        for prefix in ("", "en/"):
            loc = f"{SITE}{prefix}templates/{tid}/"
            if loc not in existing_locs:
                raw = f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{day}</lastmod>\n  </url>\n"
                new_entries.append((loc, day, raw))

    if new_entries:
        insert_at = last_tpl_idx + 1 if last_tpl_idx >= 0 else len(blocks)
        for offset, entry in enumerate(new_entries):
            blocks.insert(insert_at + offset, entry)
            gaps.insert(insert_at + offset, "")

    out = [header]
    for gap, (_, _, raw) in zip(gaps, blocks):
        out.append(gap)
        out.append(raw)
    out.append(footer)
    return "".join(out)


def find_orphan_template_dirs(
    root: Path,
    active_ids: set[str],
    protected_slugs: set[str],
) -> list[Path]:
    orphans: list[Path] = []
    for base in (root / "templates", root / "en/templates"):
        if not base.is_dir():
            continue
        for child in sorted(base.iterdir()):
            if not child.is_dir():
                continue
            slug = child.name
            if slug in active_ids or slug in protected_slugs:
                continue
            if not SAFE_ID_RE.fullmatch(slug):
                continue
            if (child / "index.html").is_file():
                orphans.append(child)
    return orphans


def sync(
    root: Path,
    *,
    catalog_url: str = PRIMARY_CATALOG_URL,
    fallback_url: str | None = FALLBACK_CATALOG_URL,
    min_templates: int = DEFAULT_MIN_TEMPLATES,
    dry_run: bool = False,
    check: bool = False,
    opener=None,
) -> int:
    growth_path = root / "data/growth-content.json"
    seo_path = root / "data/templates-seo.json"
    catalog_path = root / "data/templates-catalog.json"
    index_path = root / "templates/index.html"
    sitemap_path = root / "sitemap.xml"

    growth_content = json.loads(growth_path.read_text(encoding="utf-8"))
    col_slugs = collection_slugs_from(growth_content)
    protected = set(BUILTIN_IDS) | col_slugs

    catalog, source_used = fetch_catalog(
        primary_url=catalog_url,
        fallback_url=fallback_url,
        min_templates=min_templates,
        reserved_ids=protected,
        opener=opener,
    )

    existing_seo = json.loads(seo_path.read_text(encoding="utf-8"))
    new_seo, stats = sync_seo_document(existing_seo, catalog)
    new_growth, healed_collections = heal_collections(growth_content, new_seo)

    new_catalog_text = json.dumps(catalog, ensure_ascii=False, indent=2) + "\n"
    new_seo_text = json.dumps(new_seo, ensure_ascii=False, indent=2) + "\n"
    cloud_count = len(catalog["templates"])
    raw_growth_text = growth_path.read_text(encoding="utf-8")
    if healed_collections:
        new_growth_text = patch_tier_text(json.dumps(new_growth, ensure_ascii=False, indent=2) + "\n", cloud_count)
    else:
        new_growth_text = patch_tier_text(raw_growth_text, cloud_count)

    old_index_text = index_path.read_text(encoding="utf-8")
    new_index_text = patch_templates_index(old_index_text, catalog, new_seo)

    old_sitemap_text = sitemap_path.read_text(encoding="utf-8")
    new_sitemap_text = patch_sitemap(old_sitemap_text, new_seo, col_slugs, stats)

    active_ids = {t["id"] for t in new_seo["templates"]}
    orphans = find_orphan_template_dirs(root, active_ids, protected)

    pending_files: list[tuple[Path, str]] = []
    for path, content in (
        (catalog_path, new_catalog_text),
        (seo_path, new_seo_text),
        (index_path, new_index_text),
        (sitemap_path, new_sitemap_text),
    ):
        if not path.exists() or path.read_text(encoding="utf-8") != content:
            pending_files.append((path, content))
    if raw_growth_text != new_growth_text:
        pending_files.append((growth_path, new_growth_text))

    for rel in TIER_COPY_FILES:
        target = root / rel
        if not target.is_file():
            continue
        old_txt = target.read_text(encoding="utf-8")
        new_txt = patch_tier_text(old_txt, cloud_count)
        if old_txt != new_txt:
            pending_files.append((target, new_txt))
    folio_js_path = root / "assets/folio/folio.js"
    if folio_js_path.is_file():
        old_js = folio_js_path.read_text(encoding="utf-8")
        new_js = patch_folio_js_tier(old_js, cloud_count)
        if old_js != new_js:
            pending_files.append((folio_js_path, new_js))

    summary = (
        f"Source: {source_used} | catalog={len(catalog['templates'])} | "
        f"total_seo={len(new_seo['templates'])} | "
        f"added={len(stats['added'])} updated={len(stats['updated'])} removed={len(stats['removed'])} "
        f"healed_collections={len(healed_collections)} orphan_dirs={len(orphans)}"
    )
    print(summary)
    if stats["added"]:
        print("  Added templates:", ", ".join(stats["added"]))
    if stats["updated"]:
        print("  Updated templates:", ", ".join(stats["updated"]))
    if stats["removed"]:
        print("  Removed templates:", ", ".join(stats["removed"]))
    if healed_collections:
        print("  Healed collections:", ", ".join(healed_collections))
    if orphans:
        print("  Orphan dirs to remove:", ", ".join(str(p.relative_to(root)) for p in orphans))

    if dry_run:
        print("Dry run: no files written.")
        return 0

    if check:
        out_of_sync = [str(p.relative_to(root)) for p, _ in pending_files]
        out_of_sync += [str(p.relative_to(root)) for p in orphans]
        build_res = subprocess.run(
            [sys.executable, str(root / "scripts/build_search_pages.py"), "--check"],
            cwd=root,
            capture_output=True,
            text=True,
        )
        if out_of_sync or build_res.returncode != 0:
            if out_of_sync:
                print("Out of sync:", ", ".join(out_of_sync))
            if build_res.stdout.strip():
                print(build_res.stdout.strip())
            if build_res.stderr.strip():
                print(build_res.stderr.strip())
            return 1
        print("Templates catalog and generated pages are up to date.")
        return 0

    for path, content in pending_files:
        path.write_text(content, encoding="utf-8")

    for orphan_dir in orphans:
        shutil.rmtree(orphan_dir)

    subprocess.run(
        [sys.executable, str(root / "scripts/build_search_pages.py")],
        cwd=root,
        check=True,
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--catalog-url",
        default=PRIMARY_CATALOG_URL,
        help="Primary catalog.json URL or local file path",
    )
    parser.add_argument(
        "--fallback-url",
        default=None,
        help="Fallback catalog.json URL (defaults to Tencent COS mirror unless --catalog-url is custom)",
    )
    parser.add_argument(
        "--no-fallback",
        action="store_true",
        help="Disable fallback mirror URL",
    )
    parser.add_argument(
        "--min-templates",
        type=int,
        default=DEFAULT_MIN_TEMPLATES,
        help=f"Minimum valid cloud templates required (default: {DEFAULT_MIN_TEMPLATES})",
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=None,
        help="Website root directory (defaults to repository root)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate upstream catalog and report changes without writing files",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Exit non-zero if checked-in files differ from upstream catalog",
    )
    args = parser.parse_args(argv)

    root = args.root.resolve() if args.root else site_root_from(Path(__file__).resolve())
    if args.no_fallback:
        fallback = None
    elif args.fallback_url is not None:
        fallback = args.fallback_url
    elif args.catalog_url == PRIMARY_CATALOG_URL:
        fallback = FALLBACK_CATALOG_URL
    else:
        fallback = None

    return sync(
        root,
        catalog_url=args.catalog_url,
        fallback_url=fallback,
        min_templates=args.min_templates,
        dry_run=args.dry_run,
        check=args.check,
    )


if __name__ == "__main__":
    raise SystemExit(main())
