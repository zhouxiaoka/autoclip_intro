"""Build individual bilingual template SEO pages (102 cloud + 5 offline built-in = 107) from data/templates-seo.json.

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
    'zh': SITE + 'img/og-templates-zh.png',
    'en': SITE + 'img/og-templates-en.png',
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
    'svg': {'zh': '本地 30fps SVG 矢量时间轴确定性引擎', 'en': 'Local 30fps deterministic SVG motion engine'},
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
        'all_tpl': '浏览全部 300+ 套风格',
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
        'ref_eb_card': '来自成片分享卡 · 同款风格直通车',
        'ref_eb_wrapped': '来自创作者战报 · 高频风格 DNA',
        'ref_title': '想做出同款「{name}」效果？',
        'ref_sub_card': '已安装 AutoClip 可一键拉起并自动装配同款风格；未安装可免费下载开源桌面端，拖入视频即刻本地复刻。',
        'ref_sub_wrapped': '创作者常用高频风格。已安装 AutoClip 可直接唤起装配，或免费下载开源桌面端本地零水印复刻。',
        'ref_open': '在 AutoClip 中直接打开同款',
        'ref_dl': '免费下载桌面端（自动带同款）',
        'ref_copy': '复制同款口令',
        'ref_copied': '已复制同款链接',
    },
    'en': {
        'back': '‹ Template Gallery',
        'download': 'Download Desktop (Free)',
        'nav_dl': 'Download',
        'all_tpl': 'Browse All 300+ Styles',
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
        'ref_eb_card': 'From a shared clip card · Instant style match',
        'ref_eb_wrapped': 'From Creator Wrapped · Signature style DNA',
        'ref_title': 'Want this exact "{name}" look?',
        'ref_sub_card': 'Already have AutoClip? Open and auto-install this style in one click — or download the free open-source desktop app.',
        'ref_sub_wrapped': 'A creator signature look. Open directly in AutoClip Desktop or download free to render locally with zero watermarks.',
        'ref_open': 'Open style in AutoClip',
        'ref_dl': 'Download Desktop Free (with style)',
        'ref_copy': 'Copy style link',
        'ref_copied': 'Style link copied',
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
        framing_text = '上下两路实况分屏 + 紫色中缝承载双语字幕' if not is_en else 'Split dual live views separated by a violet bilingual caption seam'
    elif tpl['id'] == 'streamer_pip':
        framing_text = '100% 满屏沉浸竖屏游戏 + 360px 圆角悬浮主播窗' if not is_en else '100% full-bleed vertical gameplay + 360px rounded floating cam'
    safe_text = SAFE_AREA_LABEL.get(s['safe_area'], SAFE_AREA_LABEL['tiktok'])[lang]
    fonts_text = ', '.join(s.get('fonts') or ['System Sans'])
    caption_text = f'{s["font_px"]}px · {s["paging_mode"]} · bilingual: {s["bilingual_align"]}'
    source_text = eyebrow

    # Preview widget
    if tpl.get('preview_mp4_url'):
        preview_html = (
            '<div class="f-preview-frame">'
            f'<video controls playsinline preload="metadata" poster="{e(tpl["poster_url"])}?v=102">'
            f'<source src="{e(tpl["preview_mp4_url"])}?v=102" type="video/mp4">'
            '</video></div>'
            f'<p class="f-preview-cap">{e(u["preview_cap_catalog"])}</p>'
        )
    else:
        preview_html = (
            f'<div class="f-blueprint-frame">{render_blueprint_svg(tpl, lang)}</div>'
            f'<p class="f-preview-cap">{e(u["preview_cap_builtin"])}</p>'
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
    nav_start = 'Quickstart' if is_en else '快速上手'
    nav_tpl = 'Templates' if is_en else '模板库'
    nav_alt = 'Alternatives' if is_en else '竞品对比'
    nav_cases = 'Examples' if is_en else '案例库'
    back_top = 'Back to top ↗' if is_en else '返回顶部 ↗'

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
<meta name="theme-color" content="#f8f6ef">
<link rel="icon" type="image/svg+xml" href="{rel_root}logo.svg">
<link rel="icon" type="image/png" sizes="32x32" href="{rel_root}favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="{rel_root}apple-touch-icon.png">
<link rel="stylesheet" href="{rel_root}assets/folio/subpage.css?v=2026-12-18b">
<link rel="alternate" hreflang="zh-CN" href="{zh_url}">
<link rel="alternate" hreflang="en" href="{en_url}">
<link rel="alternate" hreflang="x-default" href="{en_url}">
<script src="{rel_root}assets/language-routing.js"></script>
<script type="application/ld+json">
{json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, indent=2)}
</script>
</head>
<body>
<header class="f-head" id="top">
  <a class="f-logo" href="{home_href}" aria-label="AutoClip"><img src="{rel_root}assets/folio/media/logo.svg" alt="">AutoClip</a>
  <nav class="f-nav" aria-label="{"Main navigation" if is_en else "主导航"}">
    <a href="{p_home}guides/first-clips/">{nav_start}</a>
    <a href="{gallery_href}" aria-current="page">{nav_tpl}</a>
    <a href="{p_home}alternatives/">{nav_alt}</a>
    <a href="{p_home}cases/">{nav_cases}</a>
    <a href="{rel_root}sponsors/">Sponsors</a>
  </nav>
  <div class="f-navend">
    <a class="f-gh" href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" aria-label="GitHub">GitHub ↗</a>
    <select id="language" class="f-lang" aria-label="Language / 语言">
      <option value="zh" lang="zh-CN"{" selected" if not is_en else ""}>简体中文</option>
      <option value="en" lang="en"{" selected" if is_en else ""}>English</option>
    </select>
    <a class="f-btn f-btn-sm" href="{home_href}#download">{e(u['nav_dl'])}</a>
    <button type="button" class="f-menu" aria-label="Menu" onclick="document.querySelector('.f-nav').classList.toggle('open')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg>
    </button>
  </div>
</header>
<main class="f-article-main">
  <article class="f-article f-article-wide">
    <aside class="f-ref-banner" id="tplRefBanner" hidden aria-live="polite" data-template-id="{e(tpl["id"])}" data-eb-card="{e(u["ref_eb_card"])}" data-eb-wrapped="{e(u["ref_eb_wrapped"])}" data-sub-card="{e(u["ref_sub_card"])}" data-sub-wrapped="{e(u["ref_sub_wrapped"])}">
      <div class="f-ref-copy">
        <span class="f-ref-eyebrow" id="tplRefEyebrow">{e(u["ref_eb_card"])}</span>
        <p class="f-ref-title">{e(u["ref_title"].format(name=tpl["name"][lang]))}</p>
        <p class="f-ref-sub" id="tplRefSub">{e(u["ref_sub_card"])}</p>
      </div>
      <div class="f-ref-actions">
        <a class="f-btn f-btn-sm" id="tplRefOpenBtn" href="autoclip://style/{e(tpl["id"])}" data-share-channel="deep_link" data-share-ref="clip_card" data-template-id="{e(tpl["id"])}">{e(u["ref_open"])}</a>
        <a class="f-btn-outline f-btn-sm" id="tplRefDlBtn" href="{home_href}#download" data-share-channel="download" data-share-ref="clip_card" data-template-id="{e(tpl["id"])}">{e(u["ref_dl"])}</a>
        <button type="button" class="f-ref-copy-btn" id="tplRefCopyBtn" data-recipe="autoclip://style/{e(tpl["id"])}" data-copy-ok="{e(u["ref_copied"])}" data-copy-idle="{e(u["ref_copy"])}">{e(u["ref_copy"])}</button>
      </div>
    </aside>
    <div class="f-tpl-hero">
      <div>
        <a class="f-back" href="{gallery_href}">{e(u['back'])}</a>
        <div class="f-issue"><span>{e(eyebrow)}</span></div>
        <h1>{e(d['h1'])}</h1>
        <p class="f-lede">{e(d['lede'])}</p>
        <div class="f-cli-box">
          <span class="f-cli-label">{e(u['cli_label'])}</span>
          <div class="f-cli-row">
            <code id="tplCliCmd">{e(cli_cmd)}</code>
            <button type="button" class="f-cli-copy" id="tplCopyBtn" data-copy-ok="{e(u['copied'])}" data-copy-idle="{e(u['copy'])}">{e(u['copy'])}</button>
          </div>
        </div>
        <div class="f-article-cta">
          <a class="f-btn f-btn-sm" href="{home_href}#download">{e(u['download'])}</a>
          <a class="f-btn-outline f-btn-sm" href="{gallery_href}">{e(u['all_tpl'])}</a>
        </div>
      </div>
      <div class="f-tpl-preview">
        {preview_html}
      </div>
    </div>

    <section class="f-article-sec is-major" id="design">
      <h2>{e(u['design_h'])}</h2>
      <p>{e(d['design_breakdown'])}</p>
    </section>

    <section class="f-article-sec" id="specs">
      <h2>{e(u['specs_h'])}</h2>
      <div class="f-table-wrap">
        <table class="f-table">
          <thead><tr><th scope="col">{e(u['specs_c0'])}</th><th scope="col">{e(u['specs_c1'])}</th></tr></thead>
          <tbody>{rows_html}</tbody>
        </table>
      </div>
    </section>

    <section class="f-article-sec" id="fit">
      <h2>{e(u['fit_h'])}</h2>
      <div class="f-fit-grid">
        <div class="f-fit-col">
          <h3>{e(u['best_h'])}</h3>
          <ul class="f-list">{best_lis}</ul>
        </div>
        <div class="f-fit-col">
          <h3>{e(u['avoid_h'])}</h3>
          <ul class="f-list">{avoid_lis}</ul>
        </div>
      </div>
    </section>

    <section class="f-article-sec" id="tips">
      <h2>{e(u['tips_h'])}</h2>
      <ol class="f-ordered">{tips_lis}</ol>
    </section>

    <section class="f-article-sec is-major" id="faq">
      <h2>{e(u['faq_h'])}</h2>
      <div class="f-article-faq">{faq_html}</div>
    </section>

    <nav class="f-related">
      <div class="f-folio"><span class="f-folio-left">{e(u['rel_h'])}</span></div>
      <div class="f-rel-grid">{"".join(rel_cards)}</div>
      <div class="f-related-links">
        <a href="{uc_href}">{e(uc_label)}</a>
        <a href="{gallery_href}">{e(u['all_tpl'])}</a>
      </div>
    </nav>
  </article>
</main>
<footer class="f-foot site-footer">
  <div class="f-cols">
    <div>
      <b data-f="h.product">{e(f['h.product'])}</b>
      <a href="{p_home}#how" data-f="oneclick">{e(f['oneclick'])}</a>
      <a href="{p_home}cases/" data-f="cases">{e(f['cases'])}</a>
      <a href="{gallery_href}">{nav_tpl}</a>
      <a href="{p_home}alternatives/">{nav_alt}</a>
      <a href="{p_home}#download" data-f="download">{e(f['download'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/releases" target="_blank" rel="noopener" data-f="releases">{e(f['releases'])}</a>
    </div>
    <div>
      <b data-f="h.uses">{e(f['h.uses'])}</b>
      <a href="{p_home}use-cases/podcast/" data-f="podcast">{e(f['podcast'])}</a>
      <a href="{p_home}use-cases/course/" data-f="course">{e(f['course'])}</a>
      <a href="{p_home}features/game-streams/" data-f="gamestreams">{e(f['gamestreams'])}</a>
      <a href="{p_home}features/style-cloner/" data-f="stylecloner">{e(f['stylecloner'])}</a>
      <a href="{p_home}features/publish/" data-f="publish">{e(f['publish'])}</a>
    </div>
    <div>
      <b data-f="h.res">{e(f['h.res'])}</b>
      <a href="{p_home}guides/first-clips/" data-f="first">{e(f['first'])}</a>
      <a href="{p_home}guides/podcast-to-shorts/" data-f="shortsGuide">{e(f['shortsGuide'])}</a>
      <a href="{p_home}guides/local-vs-cloud/" data-f="choice">{e(f['choice'])}</a>
      <a href="{p_home}blog/" data-f="blog">{e(f['blog'])}</a>
      <a href="{p_pub}" data-f="guide">{e(f['guide'])}</a>
      <a href="{rel_root}analytics/" data-f="privacy">{e(f['privacy'])}</a>
    </div>
    <div>
      <b data-f="h.dev">{e(f['h.dev'])}</b>
      <a href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" data-f="github">{e(f['github'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/CLI_AND_MCP.md" target="_blank" rel="noopener" data-f="cli">{e(f['cli'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/MULTI_LLM_PROVIDER_GUIDE.md" target="_blank" rel="noopener" data-f="models">{e(f['models'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/blob/main/skills/autoclip/SKILL.md" target="_blank" rel="noopener" data-f="skill">{e(f['skill'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/blob/main/LICENSE" target="_blank" rel="noopener" data-f="license">{e(f['license'])}</a>
    </div>
    <div>
      <b data-f="h.comm">{e(f['h.comm'])}</b>
      <a href="https://github.com/zhouxiaoka/autoclip/discussions" target="_blank" rel="noopener" data-f="discuss">{e(f['discuss'])}</a>
      <a href="https://github.com/zhouxiaoka/autoclip/issues/new/choose" target="_blank" rel="noopener" data-f="issue">{e(f['issue'])}</a>
      <a href="{rel_root}sponsors/">Sponsor / Partner</a>
      <a href="mailto:christine_zhouye@163.com" data-f="contact">{e(f['contact'])}</a>
    </div>
  </div>
  <div class="f-fine">
    <a class="f-logo" href="#top"><img src="{rel_root}assets/folio/media/logo.svg" alt="">AutoClip</a>
    <small data-f="copy">{e(f['copy'])}</small>
    <a href="#top">{back_top}</a>
  </div>
</footer>
<script>
document.getElementById('tplCopyBtn')?.addEventListener('click', function () {{
  var cmd = document.getElementById('tplCliCmd')?.textContent || '';
  var btn = this;
  navigator.clipboard?.writeText(cmd).then(function () {{
    btn.textContent = btn.dataset.copyOk;
    setTimeout(function () {{ btn.textContent = btn.dataset.copyIdle; }}, 1500);
  }});
}});
(function () {{
  var ref = new URLSearchParams(location.search).get('ref');
  if (ref !== 'clip_card' && ref !== 'wrapped') return;
  var banner = document.getElementById('tplRefBanner');
  if (!banner) return;
  var eb = document.getElementById('tplRefEyebrow');
  var sub = document.getElementById('tplRefSub');
  if (eb) eb.textContent = ref === 'wrapped' ? banner.dataset.ebWrapped : banner.dataset.ebCard;
  if (sub) sub.textContent = ref === 'wrapped' ? banner.dataset.subWrapped : banner.dataset.subCard;
  var openBtn = document.getElementById('tplRefOpenBtn');
  var dlBtn = document.getElementById('tplRefDlBtn');
  if (openBtn) openBtn.dataset.shareRef = ref;
  if (dlBtn) dlBtn.dataset.shareRef = ref;
  banner.hidden = false;
  requestAnimationFrame(function () {{ banner.classList.add('is-open'); }});
  var copyRefBtn = document.getElementById('tplRefCopyBtn');
  copyRefBtn?.addEventListener('click', function () {{
    var recipe = copyRefBtn.dataset.recipe || '';
    navigator.clipboard?.writeText(recipe).then(function () {{
      copyRefBtn.textContent = copyRefBtn.dataset.copyOk;
      setTimeout(function () {{ copyRefBtn.textContent = copyRefBtn.dataset.copyIdle; }}, 1600);
    }});
  }});
  fetch('{rel_root}data/release.json').then(function (r) {{ return r.ok ? r.json() : null; }}).then(function (rel) {{
    if (!rel || !rel.assets || !dlBtn) return;
    var isWin = /Windows/i.test(navigator.userAgent || '');
    var asset = (isWin && rel.assets.win) ? rel.assets.win : rel.assets.mac;
    if (asset && asset.url) dlBtn.href = asset.url;
  }}).catch(function () {{}});
}})();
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
