"""Build 36 individual bilingual template SEO pages from data/templates-seo.json.

Generates crawlable static zh/en HTML at:
  - templates/<id>/index.html
  - en/templates/<id>/index.html

Invoked automatically by scripts/build_search_pages.py (supports --check).
"""
from __future__ import annotations

import html
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://autoclip.tv/'
DATA_PATH = ROOT / 'data/templates-seo.json'

SOCIAL_IMAGE = {
    'zh': SITE + 'img/og.png',
    'en': SITE + 'img/og-en.png',
}

USE_CASE_LABELS = {
    'use-cases/podcast/': {
        'zh': '延伸场景：访谈与播客自动切片指南',
        'en': 'Related use case: Turn Podcasts & Long Interviews into Shorts Locally',
    },
    'use-cases/course/': {
        'zh': '延伸场景：课程与讲座干货切片指南',
        'en': 'Related use case: Turn Courses, Lectures & Keynotes into Clips Locally',
    },
    'guides/twitch-vod-to-shorts/': {
        'zh': '延伸教程：Twitch VOD / OBS 游戏直播本地剪成 Shorts',
        'en': 'Related guide: How to Turn a Twitch VOD into Shorts & TikToks Locally',
    },
    'features/game-streams/': {
        'zh': '延伸功能：游戏直播切片 · OBS 下播自动接管与 6 种回放来源',
        'en': 'Related feature: Game Stream Clipping · OBS Auto-Capture & 6 Replay Sources',
    },
    'features/style-cloner/': {
        'zh': '延伸功能：AI 风格克隆 — 把任意爆款参考视频 60 秒变成你的专属模板',
        'en': 'Related feature: AI Style Cloner — Clone Any Viral Reference into a Local Template',
    },
    'guides/first-clips/': {
        'zh': '延伸教程：AutoClip 首次出片上手清单（10–30 分钟实测）',
        'en': 'Related guide: Quickstart — Cut Long Videos into Shorts Locally',
    },
    'guides/podcast-to-shorts/': {
        'zh': '延伸教程：播客长访谈怎么自动剪成 Shorts / 抖音 / 小红书',
        'en': 'Related guide: How to Turn a Podcast into Shorts, Reels & TikToks Locally',
    },
}

RUNTIME_LABEL = {
    'gsap': {'zh': 'GSAP 确定性时间轴引擎（30fps）', 'en': 'GSAP paused-timeline engine (30fps)'},
    'canvas': {'zh': '本地 30fps HTML/Canvas 确定性合成', 'en': 'Local 30fps HTML/Canvas deterministic render'},
    'ffmpeg': {'zh': '纯本地 FFmpeg 极速管线（零 HTML 覆层开销）', 'en': 'Pure local FFmpeg pipeline (zero HTML overlay overhead)'},
}

FRAMING_LABEL = {
    'full_face': {'zh': '9:16 全屏人物构图（自动人脸安全区保护）', 'en': '9:16 full-bleed framing (face-safe zone protected)'},
    'window': {'zh': '居中 16:9 完整横屏窗口（保留双人/PPT 不裁切）', 'en': 'Centered 16:9 widescreen window (uncropped speakers & slides)'},
    'auto': {'zh': '按目标平台自动匹配 9:16 竖屏或 16:9 横屏', 'en': 'Matches target platform (9:16 vertical or 16:9 landscape)'},
}

SAFE_AREA_LABEL = {
    'tiktok': {'zh': 'TikTok / YouTube Shorts / Reels 避让区', 'en': 'TikTok / YouTube Shorts / Reels safe zone'},
    'douyin': {'zh': '抖音 / 视频号避让区', 'en': 'Douyin / vertical feed safe zone'},
    'xiaohongshu': {'zh': '小红书 / 3:4 与 9:16 避让区', 'en': 'Xiaohongshu / vertical feed safe zone'},
    'platform_default': {'zh': '按所选发布平台自动适配', 'en': 'Platform default safe margins'},
}

UI = {
    'zh': {
        'back': '‹ 模板广场',
        'download': '免费下载桌面端',
        'nav_dl': '下载',
        'all_tpl': '浏览全部 36 款模板',
        'cli_label': 'CLI / Agent 一键使用',
        'copy': '复制',
        'copied': '已复制',
        'design_h': '版式结构与视觉拆解',
        'specs_h': '真实技术参数与可调项',
        'specs_c0': '参数项',
        'specs_c1': '模板实测配置',
        'row_id': '模板 ID',
        'row_source': '来源与版本',
        'row_canvas': '输出画幅与帧率',
        'row_framing': '构图方式',
        'row_runtime': '渲染与动效引擎',
        'row_caption': '字幕字号与分页',
        'row_safe': '平台安全区',
        'row_fonts': '内置字体栈',
        'row_vars': '可调品牌变量（Brand Kit）',
        'row_nle': '二次精剪导出（v1.6.8+）',
        'nle_val': '免费开源版原生支持导出剪映 / CapCut、Premiere Pro、DaVinci Resolve、Final Cut Pro 时间轴工程',
        'vars_fixed': '固定视觉配色（零配置开箱即用；如需改色可导出原生 NLE 工程或使用 AI 风格克隆定制变体）',
        'fit_h': '适用题材与避坑建议',
        'best_h': '最适合以下内容',
        'avoid_h': '以下场景建议换用其他模板',
        'tips_h': '实操调优建议',
        'faq_h': '模板常见问题（FAQ）',
        'rel_h': '相似与搭配模板推荐',
        'src_builtin': '桌面端内置 · 离线即用',
        'src_catalog': '官方模板库热更新',
        'min_ver': '需 Desktop ≥ v{v}',
        'depth_yes': ' + 3 层本地人像景深抠图',
        'preview_cap_catalog': '真实渲染预览 · 1080×1920 30fps · 本地零费用无水印输出',
        'preview_cap_builtin': '真实 template.yaml 构图与安全区线框示意（内置模板离线即用）',
        'blueprint_title': '安全区与槽位蓝图',
        'var_color': '主色',
        'var_scale': '字号',
        'var_depth': '3D 景深开关',
    },
    'en': {
        'back': '‹ Template Gallery',
        'download': 'Download Desktop (Free)',
        'nav_dl': 'Download',
        'all_tpl': 'Browse All 36 Templates',
        'cli_label': 'Run via CLI / Agent in one command',
        'copy': 'Copy',
        'copied': 'Copied',
        'design_h': 'Layout mechanics & visual breakdown',
        'specs_h': 'Verified manifest specs & customizable controls',
        'specs_c0': 'Specification',
        'specs_c1': 'Shipped configuration',
        'row_id': 'Template ID',
        'row_source': 'Distribution & version',
        'row_canvas': 'Canvas & frame rate',
        'row_framing': 'Framing geometry',
        'row_runtime': 'Motion & render engine',
        'row_caption': 'Caption size & paging',
        'row_safe': 'Platform safe area',
        'row_fonts': 'Bundled typefaces',
        'row_vars': 'Brand-Variable controls',
        'row_nle': 'NLE timeline export (v1.6.8+)',
        'nle_val': 'Free open-source edition exports native timelines to CapCut / Jianying, Adobe Premiere Pro, DaVinci Resolve & Final Cut Pro',
        'vars_fixed': 'Fixed signature palette (zero-config out of the box; use native NLE export or AI Style Cloner to build custom variants)',
        'fit_h': 'Best-fit genres & when to pick another template',
        'best_h': 'Best suited for',
        'avoid_h': 'Skip this template when',
        'tips_h': 'Practical setup & tuning tips',
        'faq_h': 'Template FAQ',
        'rel_h': 'Related templates & guides',
        'src_builtin': 'Built-in desktop template · 100% offline',
        'src_catalog': 'Official hot-updatable catalog',
        'min_ver': 'Requires Desktop ≥ v{v}',
        'depth_yes': ' + 3-layer local subject matte',
        'preview_cap_catalog': 'Real rendered preview · 1080×1920 30fps · Local watermark-free export',
        'preview_cap_builtin': 'Exact layout & safe-zone wireframe from template.yaml (ships built-in offline)',
        'blueprint_title': 'Layout & Safe-Zone Blueprint',
        'var_color': 'Accent color',
        'var_scale': 'Font scale',
        'var_depth': '3D Depth toggle',
    },
}


def e(val) -> str:
    return html.escape(str(val), quote=True)


def render_blueprint_svg(tpl: dict, lang: str) -> str:
    """Render an accurate hairline 9:16 layout wireframe SVG for built-in templates."""
    s = tpl['specs']
    # Scale 1080x1920 -> 270x480 (factor 0.25)
    hook_y = max(24, min(420, int(s['hook_top'] * 0.25)))
    sub_y = max(60, min(440, int(s['sub_top'] * 0.25)))
    hz0 = max(12, int(s['head_zone'][0] * 0.25))
    hz1 = min(460, int(s['head_zone'][1] * 0.25))
    is_window = s['framing'] == 'window'
    is_classic = tpl['id'] == 'classic'
    lbl_hook = f"HOOK · y={s['hook_top']}px"
    lbl_sub = f"SUBTITLE {s['font_px']}px · y={s['sub_top']}px"
    lbl_frame = "16:9 WINDOW (UNCROPPED)" if is_window else ("AUTO 9:16 / 16:9" if is_classic else f"HEAD ZONE · {s['head_zone'][0]}–{s['head_zone'][1]}px")
    mid_box = (
        '<rect x="18" y="148" width="234" height="132" rx="4" fill="#F6F5F3" stroke="#1A1A19" stroke-width="1.2"/>'
        f'<text x="135" y="218" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="#1A1A19">{e(lbl_frame)}</text>'
        if is_window else
        f'<rect x="26" y="{hz0}" width="218" height="{max(64, hz1 - hz0)}" rx="4" fill="#F6F5F3" stroke="#8C8984" stroke-dasharray="4 3" stroke-width="1"/>'
        f'<text x="135" y="{hz0 + max(64, hz1 - hz0)//2 + 3}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" fill="#6B6862">{e(lbl_frame)}</text>'
    )
    return (
        f'<svg viewBox="0 0 270 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{e(tpl["name"][lang])} {e(UI[lang]["blueprint_title"])}">'
        '<rect x="0" y="0" width="270" height="480" fill="#FFFFFF"/>'
        '<rect x="12" y="12" width="246" height="456" rx="4" fill="none" stroke="#E5E3DE" stroke-width="1"/>'
        f'<text x="20" y="28" font-family="ui-monospace,monospace" font-size="8" fill="#8C8984">1080×1920 · {e(tpl["id"].upper())}</text>'
        f'{mid_box}'
        f'<rect x="24" y="{hook_y}" width="222" height="26" rx="3" fill="none" stroke="#1A1A19" stroke-width="1"/>'
        f'<text x="135" y="{hook_y + 16}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" fill="#1A1A19">{e(lbl_hook)}</text>'
        f'<rect x="20" y="{sub_y}" width="230" height="32" rx="3" fill="#1A1A19"/>'
        f'<text x="135" y="{sub_y + 19}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.5" fill="#F6F5F3">{e(lbl_sub)}</text>'
        '</svg>'
    )


def format_variables(tpl: dict, lang: str) -> str:
    vs = tpl['specs'].get('variables') or []
    if not vs:
        return e(UI[lang]['vars_fixed'])
    parts = []
    for v in vs:
        if v['kind'] == 'color':
            parts.append(
                f'<span class="tpl-swatch" style="background:{e(v["default"])}"></span>'
                f'<strong>{e(UI[lang]["var_color"])}</strong> (<code>accent_color</code>, default <code>{e(v["default"])}</code>)'
            )
        elif v['kind'] == 'select':
            opts = ' / '.join(v.get('options') or ['S', 'M', 'L'])
            parts.append(
                f'<strong>{e(UI[lang]["var_scale"])}</strong> (<code>font_scale</code>: {e(opts)}, default <code>{e(v["default"])}</code>)'
            )
        elif v['kind'] == 'boolean':
            parts.append(
                f'<strong>{e(UI[lang]["var_depth"])}</strong> (<code>{e(v["key"])}</code>: true / false)'
            )
    return ' · '.join(parts)


def render_page(tpl: dict, by_id: dict[str, dict], lang: str, footer_dict: dict[str, str], updated: str) -> str:
    u = UI[lang]
    d = tpl[lang]
    s = tpl['specs']
    is_en = lang == 'en'
    prefix = 'en/' if is_en else ''
    rel_root = '../../../' if is_en else '../../'
    home_href = '../../' if is_en else '../../'
    gallery_href = '../'
    page_route = f'templates/{tpl["id"]}/'
    canonical = f'{SITE}{prefix}{page_route}'
    zh_url = f'{SITE}{page_route}'
    en_url = f'{SITE}en/{page_route}'
    cli_cmd = f'autoclip run <video_or_url> --template {tpl["id"]}'

    # Build meta eyebrow
    if tpl['source'] == 'builtin':
        eyebrow = u['src_builtin']
    else:
        eyebrow = f'{u["src_catalog"]} · v{tpl["version"]}'
        if tpl.get('min_app_version'):
            eyebrow += ' · ' + u['min_ver'].format(v=tpl['min_app_version'])

    # Runtime & framing strings
    rt_text = RUNTIME_LABEL.get(s['motion_runtime'], RUNTIME_LABEL['canvas'])[lang]
    if s.get('subject_layer'):
        rt_text += u['depth_yes']
    framing_text = FRAMING_LABEL.get(s['framing'], FRAMING_LABEL['full_face'])[lang]
    if tpl['id'] == 'streamer_split':
        framing_text = '上 38% 全宽主播特写 + 下 62% 纯净游戏竖屏分屏' if not is_en else '38% full-bleed top facecam + 62% bottom gameplay split'
    elif tpl['id'] == 'streamer_pip':
        framing_text = '100% 满屏沉浸竖屏游戏 + 360px 圆角悬浮主播窗' if not is_en else '100% full-bleed vertical gameplay + 360px rounded floating cam'
    safe_text = SAFE_AREA_LABEL.get(s['safe_area'], SAFE_AREA_LABEL['tiktok'])[lang]
    fonts_text = ', '.join(s.get('fonts') or ['System Sans'])
    caption_text = f'{s["font_px"]}px · {s["paging_mode"]} · bilingual: {s["bilingual_align"]}'
    source_text = eyebrow

    # Preview widget
    if tpl.get('preview_mp4_url'):
        preview_html = (
            '<div class="tpl-preview-frame">'
            f'<video controls playsinline preload="metadata" poster="{e(tpl["poster_url"])}?v=b4">'
            f'<source src="{e(tpl["preview_mp4_url"])}?v=b4" type="video/mp4">'
            '</video></div>'
            f'<p class="tpl-preview-cap">{e(u["preview_cap_catalog"])}</p>'
        )
    else:
        preview_html = (
            f'<div class="tpl-blueprint-frame">{render_blueprint_svg(tpl, lang)}</div>'
            f'<p class="tpl-preview-cap">{e(u["preview_cap_builtin"])}</p>'
        )

    # Specs rows
    spec_rows = [
        (u['row_id'], f'<code>{e(tpl["id"])}</code>'),
        (u['row_source'], e(source_text)),
        (u['row_canvas'], e(s['canvas'])),
        (u['row_framing'], e(framing_text)),
        (u['row_runtime'], e(rt_text)),
        (u['row_caption'], e(caption_text)),
        (u['row_safe'], e(safe_text)),
        (u['row_fonts'], e(fonts_text)),
        (u['row_vars'], format_variables(tpl, lang)),
        (u['row_nle'], e(u['nle_val'])),
    ]
    rows_html = ''.join(f'<tr><td>{e(k)}</td><td>{v}</td></tr>' for k, v in spec_rows)

    best_lis = ''.join(f'<li>{e(x)}</li>' for x in d['best_for'])
    avoid_lis = ''.join(f'<li>{e(x)}</li>' for x in d['avoid_when'])
    tips_lis = ''.join(f'<li>{e(x)}</li>' for x in d['tuning_tips'])
    faq_html = ''.join(
        f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>'
        for q, a in d['faq']
    )

    rel_cards = []
    for rid in tpl['related']:
        rt = by_id[rid]
        rname = rt['name'][lang]
        rsub = rt['short_desc'][lang]
        rel_cards.append(f'<a href="../{e(rid)}/"><strong>{e(rname)} ({e(rid)})</strong><span>{e(rsub)}</span></a>')

    uc = tpl['use_case_link']
    uc_href = f'{rel_root}{"en/" if is_en else ""}{uc}'
    uc_label = USE_CASE_LABELS[uc][lang]

    # JSON-LD
    graph = [
        {
            '@type': 'Article',
            'headline': d['h1'],
            'description': d['meta_desc'],
            'inLanguage': 'en' if is_en else 'zh-CN',
            'datePublished': updated,
            'dateModified': updated,
            'url': canonical,
            'author': {'@type': 'Organization', 'name': 'AutoClip', 'url': SITE},
            'mainEntityOfPage': canonical,
        },
        {
            '@type': 'FAQPage',
            'inLanguage': 'en' if is_en else 'zh-CN',
            'url': canonical + '#faq',
            'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}}
                for q, a in d['faq']
            ],
        },
    ]
    if tpl.get('preview_mp4_url'):
        graph.append({
            '@type': 'VideoObject',
            'name': d['h1'],
            'description': d['meta_desc'],
            'inLanguage': 'en' if is_en else 'zh-CN',
            'thumbnailUrl': tpl['poster_url'],
            'contentUrl': tpl['preview_mp4_url'],
            'uploadDate': updated + 'T00:00:00+08:00',
            'url': canonical,
        })

    fonts_href = (
        'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@400;500&amp;display=swap'
        if is_en else
        'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@400;500&amp;family=Noto+Sans+SC:wght@400;500&amp;display=swap'
    )

    # Footer localized links
    p_home = f'{rel_root}{"en/" if is_en else ""}'
    p_pub = f'{rel_root}guides/publish/{"?lang=en" if is_en else ""}'
    f = footer_dict

    return f'''<!DOCTYPE html>
<html lang="{"en" if is_en else "zh-CN"}" data-static-language="{lang}" data-source-path="{page_route}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(d['seo_title'])}</title>
<meta name="description" content="{e(d['meta_desc'])}">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{e(d['seo_title'])}">
<meta property="og:description" content="{e(d['meta_desc'])}">
<meta property="og:type" content="article">
<meta property="og:locale" content="{"en_US" if is_en else "zh_CN"}">
<meta property="og:locale:alternate" content="{"zh_CN" if is_en else "en_US"}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SOCIAL_IMAGE[lang]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(d['seo_title'])}">
<meta name="twitter:description" content="{e(d['meta_desc'])}">
<meta name="twitter:image" content="{SOCIAL_IMAGE[lang]}">
<meta name="theme-color" content="#F6F5F3">
<link rel="icon" type="image/svg+xml" href="{rel_root}logo.svg">
<link rel="icon" type="image/png" sizes="32x32" href="{rel_root}favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="{rel_root}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{fonts_href}" rel="stylesheet" media="print" onload="this.media=&#x27;all&#x27;">
<link rel="stylesheet" href="{rel_root}tokens.css">
<link rel="stylesheet" href="{rel_root}assets/home.css?v=2026-10-02-player">
<link rel="stylesheet" href="{rel_root}assets/article.css">
<link rel="alternate" hreflang="zh-CN" href="{zh_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="x-default" href="{en_url}">
<script src="{rel_root}assets/language-routing.js"></script>
<script type="application/ld+json">
{json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, indent=2)}
</script>
</head>
<body class="paper-article">
<div class="footer-reveal" aria-hidden="true">
  <img src="{rel_root}assets/art/reveal-01-camera.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
  <img src="{rel_root}assets/art/reveal-02-wash.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
  <img src="{rel_root}assets/art/reveal-03-scissors.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
  <img src="{rel_root}assets/art/reveal-04-stamp.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
  <img src="{rel_root}assets/art/reveal-05-lens.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
  <img src="{rel_root}assets/art/reveal-06-clips.webp" alt="" width="1280" height="720" loading="lazy" decoding="async">
</div>
<div class="site-flow">
<header class="nav">
  <div class="container nav-in">
    <a class="brand serif" href="{home_href}" aria-label="AutoClip"><img src="{rel_root}logo.svg" alt="">AutoClip</a>
    <div class="nav-right">
      <div id="ac-docsearch" class="nav-docsearch"></div>
      <div class="lang">
        <select id="language" aria-label="Language / 语言">
          <option value="zh" lang="zh-CN"{" selected" if not is_en else ""}>简体中文</option>
          <option value="en" lang="en"{" selected" if is_en else ""}>English</option>
        </select>
      </div>
      <a class="btn btn-primary btn-sm" href="{home_href}#download">{e(u['nav_dl'])}</a>
    </div>
  </div>
</header>
<main class="article-main paper-main">
  <article class="container article-content tpl-detail-content">
    <div class="tpl-detail-hero">
      <div>
        <a class="back" href="{gallery_href}">{e(u['back'])}</a>
        <div class="tpl-detail-meta">{e(eyebrow)}</div>
        <h1>{e(d['h1'])}</h1>
        <p class="lede">{e(d['lede'])}</p>
        <div class="tpl-cli-box">
          <span class="tpl-cli-label">{e(u['cli_label'])}</span>
          <div class="tpl-cli-row">
            <code id="tplCliCmd">{e(cli_cmd)}</code>
            <button type="button" class="tpl-cli-copy" id="tplCopyBtn" data-copy-ok="{e(u['copied'])}" data-copy-idle="{e(u['copy'])}">{e(u['copy'])}</button>
          </div>
        </div>
        <div class="inner-cta">
          <a class="btn btn-primary btn-sm" href="{home_href}#download">{e(u['download'])}</a>
          <a class="btn btn-secondary btn-sm" href="{gallery_href}">{e(u['all_tpl'])}</a>
        </div>
      </div>
      <div class="tpl-detail-preview">
        {preview_html}
      </div>
    </div>

    <section class="article-section" id="design">
      <h2>{e(u['design_h'])}</h2>
      <p>{e(d['design_breakdown'])}</p>
    </section>

    <section class="article-section" id="specs">
      <h2>{e(u['specs_h'])}</h2>
      <div class="article-table-wrap">
        <table class="article-table">
          <thead><tr><th scope="col">{e(u['specs_c0'])}</th><th scope="col">{e(u['specs_c1'])}</th></tr></thead>
          <tbody>{rows_html}</tbody>
        </table>
      </div>
    </section>

    <section class="article-section" id="fit">
      <h2>{e(u['fit_h'])}</h2>
      <div class="tpl-fit-grid">
        <div class="tpl-fit-col">
          <h3>{e(u['best_h'])}</h3>
          <ul class="article-list">{best_lis}</ul>
        </div>
        <div class="tpl-fit-col">
          <h3>{e(u['avoid_h'])}</h3>
          <ul class="article-list">{avoid_lis}</ul>
        </div>
      </div>
    </section>

    <section class="article-section" id="tips">
      <h2>{e(u['tips_h'])}</h2>
      <ol class="article-steps">{tips_lis}</ol>
    </section>

    <section class="article-section" id="faq">
      <h2>{e(u['faq_h'])}</h2>
      <div class="article-faq">{faq_html}</div>
    </section>

    <nav class="article-related">
      <h2>{e(u['rel_h'])}</h2>
      <div class="tpl-rel-grid">{"".join(rel_cards)}</div>
      <a href="{uc_href}" style="margin-top:12px;">{e(uc_label)}</a>
      <a href="{gallery_href}">{e(u['all_tpl'])}</a>
    </nav>
  </article>
</main>
<footer class="footer site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
      <div class="fcol"><h3 data-f="h.product">{e(f['h.product'])}</h3><a href="{p_home}#how" data-f="oneclick">{e(f['oneclick'])}</a><a href="{p_home}cases/" data-f="cases">{e(f['cases'])}</a><a href="{p_home}#numbers" data-f="numbers">{e(f['numbers'])}</a><a href="{p_home}#download" data-f="download">{e(f['download'])}</a><a href="https://github.com/zhouxiaoka/autoclip/releases" target="_blank" rel="noopener" data-f="releases">{e(f['releases'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/CHANGELOG.md" target="_blank" rel="noopener" data-f="changelog">{e(f['changelog'])}</a></div>
      </div>
      <nav class="footer-links" aria-label="{"Footer" if is_en else "页脚"}">
      <div class="fcol"><h3 data-f="h.uses">{e(f['h.uses'])}</h3><a href="{p_home}use-cases/podcast/" data-f="podcast">{e(f['podcast'])}</a><a href="{p_home}use-cases/course/" data-f="course">{e(f['course'])}</a><a href="{p_home}features/game-streams/" data-f="gamestreams">{e(f['gamestreams'])}</a><a href="{p_home}features/publish/" data-f="publish">{e(f['publish'])}</a><a href="{p_home}features/auto-cover/" data-f="cover">{e(f['cover'])}</a></div>
      <div class="fcol"><h3 data-f="h.res">{e(f['h.res'])}</h3><a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/USER_INSTALLATION_GUIDE.md" target="_blank" rel="noopener" data-f="install">{e(f['install'])}</a><a href="{p_home}guides/first-clips/" data-f="first">{e(f['first'])}</a><a href="{p_home}guides/podcast-to-shorts/" data-f="shortsGuide">{e(f['shortsGuide'])}</a><a href="{p_home}guides/local-vs-cloud/" data-f="choice">{e(f['choice'])}</a><a href="{p_home}blog/" data-f="blog">{e(f['blog'])}</a><a href="{p_pub}" data-f="guide">{e(f['guide'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/MULTI_LLM_PROVIDER_GUIDE.md" target="_blank" rel="noopener" data-f="models">{e(f['models'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/FAQ.md" target="_blank" rel="noopener" data-f="faq">{e(f['faq'])}</a><a href="{rel_root}analytics/" data-f="privacy">{e(f['privacy'])}</a></div>
      <div class="fcol"><h3 data-f="h.dev">{e(f['h.dev'])}</h3><a href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" data-f="github">{e(f['github'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/CLI_AND_MCP.md" target="_blank" rel="noopener" data-f="cli">{e(f['cli'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/DOCKER.md" target="_blank" rel="noopener" data-f="docker">{e(f['docker'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/skills/autoclip/SKILL.md" target="_blank" rel="noopener" data-f="skill">{e(f['skill'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener" data-f="contrib">{e(f['contrib'])}</a><a href="https://github.com/zhouxiaoka/autoclip/blob/main/LICENSE" target="_blank" rel="noopener" data-f="license">{e(f['license'])}</a></div>
      <div class="fcol"><h3 data-f="h.comm">{e(f['h.comm'])}</h3><a href="https://github.com/zhouxiaoka/autoclip/discussions" target="_blank" rel="noopener" data-f="discuss">{e(f['discuss'])}</a><a href="https://github.com/zhouxiaoka/autoclip/discussions/new?category=show-and-tell" target="_blank" rel="noopener" data-f="submit">{e(f['submit'])}</a><a href="https://github.com/zhouxiaoka/autoclip/issues/new/choose" target="_blank" rel="noopener" data-f="issue">{e(f['issue'])}</a><a href="https://github.com/zhouxiaoka/autoclip/issues/96" target="_blank" rel="noopener" data-f="known">{e(f['known'])}</a><a href="mailto:christine_zhouye@163.com" data-f="contact">{e(f['contact'])}</a></div>
      </nav>
    </div>
    <div class="footer-meta">
      <div class="footer-social">
        <a href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.66-.22.66-.48 0-.24-.01-.87-.01-1.7-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.1-1.46-1.1-1.46-.9-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0112 6.8c.85.004 1.71.11 2.51.32 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85 0 1.33-.01 2.4-.01 2.73 0 .27.16.58.67.48A10.01 10.01 0 0022 12c0-5.52-4.48-10-10-10z"></path></svg></a>
        <a href="mailto:christine_zhouye@163.com" aria-label="Email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3.5 6.5l8.5 6 8.5-6"></path></svg></a>
      </div>
      <span data-f="copy">{e(f['copy'])}</span>
    </div>
    <a class="footer-mark" href="{p_home}" aria-label="AutoClip">
      <svg class="footer-wordmark" viewBox="0 0 920 168" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <text x="460" y="148" text-anchor="middle">AutoClip</text>
      </svg>
    </a>
  </div>
</footer>
<div class="footer-reveal-end" aria-hidden="true"></div>
</div>
<script>
document.getElementById('tplCopyBtn')?.addEventListener('click', function () {{
  var cmd = document.getElementById('tplCliCmd')?.textContent || '';
  var btn = this;
  navigator.clipboard?.writeText(cmd).then(function () {{
    btn.textContent = btn.dataset.copyOk;
    setTimeout(function () {{ btn.textContent = btn.dataset.copyIdle; }}, 1500);
  }});
}});
</script>
<script src="{rel_root}assets/footer.js"></script>
<script src="{rel_root}assets/analytics-config.js"></script>
<script src="{rel_root}assets/analytics.js"></script>
</body>
</html>
'''


def template_routes() -> set[str]:
    if not DATA_PATH.exists():
        return set()
    data = json.loads(DATA_PATH.read_text())
    return {f'templates/{t["id"]}/' for t in data['templates']}


def build(check: bool = False, footer_catalog: dict | None = None) -> bool:
    if not DATA_PATH.exists():
        return False
    data = json.loads(DATA_PATH.read_text())
    templates = data['templates']
    updated = data.get('updated', '2026-12-04')
    by_id = {t['id']: t for t in templates}
    if footer_catalog is None:
        from build_search_pages import catalogs
        footer_catalog = catalogs()['footer']
    changed = []
    for tpl in templates:
        for lang in ('zh', 'en'):
            dest = f'{"en/" if lang == "en" else ""}templates/{tpl["id"]}/index.html'
            rendered = render_page(tpl, by_id, lang, footer_catalog[lang], updated)
            target = ROOT / dest
            if not target.exists() or target.read_text() != rendered:
                changed.append(dest)
                if not check:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_text(rendered)
    if changed:
        label = 'Out of date templates: ' if check else 'Updated templates: '
        print(f'{label}{len(changed)} pages')
    return bool(changed)


if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--check', action='store_true')
    raise SystemExit(build(ap.parse_args().check))
