"""Build substantive guides, comparisons and evidence pages in the unified Folio design system."""
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://autoclip.tv/'
MEDIA = 'https://pub-3fb92949b9c2480b89feec5ec03f3540.r2.dev/cases/'


def e(value):
    return html.escape(str(value), quote=True)


def folio_header(depth, langs, c):
    lang_opts = []
    if 'zh' in langs:
        lang_opts.append('<option value="zh" lang="zh-CN" selected>简体中文</option>')
    if 'en' in langs:
        lang_opts.append('<option value="en" lang="en">English</option>')
    if 'es' in langs:
        lang_opts.append('<option value="es" lang="es">Español</option>')
    return (
        f'<header class="f-head" id="top">'
        f'<a class="f-logo" href="{depth}" aria-label="AutoClip"><img src="{depth}assets/folio/media/logo.svg" alt="">AutoClip</a>'
        f'<nav class="f-nav" aria-label="主导航">'
        f'<a href="{depth}guides/first-clips/" data-copy="nav_start">{e(c["nav_start"])}</a>'
        f'<a href="{depth}templates/" data-copy="nav_tpl">{e(c["nav_tpl"])}</a>'
        f'<a href="{depth}alternatives/" data-copy="nav_alt">{e(c["nav_alt"])}</a>'
        f'<a href="{depth}cases/" data-copy="nav_cases">{e(c["nav_cases"])}</a>'
        f'<a href="{depth}sponsors/">Sponsors</a>'
        f'</nav>'
        f'<div class="f-navend">'
        f'<a class="f-gh" href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" aria-label="GitHub">GitHub ↗</a>'
        f'<select id="language" class="f-lang" aria-label="Language / 语言">{"".join(lang_opts)}</select>'
        f'<a class="f-btn f-btn-sm" href="{depth}#download" data-copy="download">{e(c["download"])}</a>'
        f'<button type="button" class="f-menu" aria-label="Menu" onclick="document.querySelector(\'.f-nav\').classList.toggle(\'open\')">'
        f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg>'
        f'</button>'
        f'</div></header>'
    )


def folio_footer(depth, c):
    return (
        f'<footer class="f-foot site-footer">'
        f'<div class="f-cols">'
        f'<div><b data-f="h.product">产品</b>'
        f'<a href="{depth}#how" data-f="oneclick">一键出片</a>'
        f'<a href="{depth}cases/" data-f="cases">案例库</a>'
        f'<a href="{depth}templates/" data-copy="nav_tpl">{e(c["nav_tpl"])}</a>'
        f'<a href="{depth}alternatives/" data-copy="nav_alt">{e(c["nav_alt"])}</a>'
        f'<a href="{depth}#download" data-f="download">下载</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/releases" target="_blank" rel="noopener" data-f="releases">版本发布</a>'
        f'</div>'
        f'<div><b data-f="h.uses">使用场景</b>'
        f'<a href="{depth}use-cases/podcast/" data-f="podcast">访谈播客</a>'
        f'<a href="{depth}use-cases/course/" data-f="course">课程讲解</a>'
        f'<a href="{depth}features/game-streams/" data-f="gamestreams">游戏直播切片</a>'
        f'<a href="{depth}features/style-cloner/" data-f="stylecloner">AI 风格克隆</a>'
        f'<a href="{depth}features/publish/" data-f="publish">发布到各平台</a>'
        f'</div>'
        f'<div><b data-f="h.res">资源</b>'
        f'<a href="{depth}guides/first-clips/" data-f="first">首次出片教程</a>'
        f'<a href="{depth}guides/podcast-to-shorts/" data-f="shortsGuide">播客剪成 Shorts</a>'
        f'<a href="{depth}guides/local-vs-cloud/" data-f="choice">本地与云端怎么选</a>'
        f'<a href="{depth}blog/" data-f="blog">博客</a>'
        f'<a href="{depth}guides/publish/" data-f="guide">发布教程</a>'
        f'<a href="{depth}analytics/" data-f="privacy">隐私政策</a>'
        f'</div>'
        f'<div><b data-f="h.dev">开发者</b>'
        f'<a href="https://github.com/zhouxiaoka/autoclip" target="_blank" rel="noopener" data-f="github">GitHub</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/CLI_AND_MCP.md" target="_blank" rel="noopener" data-f="cli">CLI / MCP</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/MULTI_LLM_PROVIDER_GUIDE.md" target="_blank" rel="noopener" data-f="models">模型配置</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/skills/autoclip/SKILL.md" target="_blank" rel="noopener" data-f="skill">Agent skill</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/LICENSE" target="_blank" rel="noopener" data-f="license">MIT 许可</a>'
        f'</div>'
        f'<div><b data-f="h.comm">社区</b>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/discussions" target="_blank" rel="noopener" data-f="discuss">讨论区</a>'
        f'<a href="https://github.com/zhouxiaoka/autoclip/issues/new/choose" target="_blank" rel="noopener" data-f="issue">反馈问题</a>'
        f'<a href="{depth}sponsors/">Sponsor / Partner</a>'
        f'<a href="mailto:christine_zhouye@163.com" data-f="contact">联系合作</a>'
        f'</div>'
        f'</div>'
        f'<div class="f-fine">'
        f'<a class="f-logo" href="#top"><img src="{depth}assets/folio/media/logo.svg" alt="">AutoClip</a>'
        f'<small data-f="copy">© 2025–2026 AutoClip · MIT 许可</small>'
        f'<a href="#top" data-copy="back_top">{e(c["back_top"])}</a>'
        f'</div></footer>'
    )


def render(path, item, contents, base_lang='zh'):
    depth = '../' * len([p for p in path.split('/') if p])
    copies = {}
    updated = item.get('updated', '2026-12-04' if base_lang == 'es' else '2026-10-02')
    eyebrow_map = {
        'case': {'zh': '实测案例', 'en': 'Recorded case', 'es': 'Caso real'},
        'guide': {'zh': '使用教程', 'en': 'Guide', 'es': 'Guía rápida'},
        'alternative': {'zh': '客观对比', 'en': 'Comparison', 'es': 'Comparativa'},
        'collection': {'zh': '精选风格合集', 'en': 'Curated Collection', 'es': 'Colección'},
    }
    tpl_catalog = {t['id']: t for t in json.loads((ROOT / 'data/templates-seo.json').read_text())['templates']} if item.get('template_ids') else {}
    langs = [l for l in ('zh', 'en', 'es') if l in item]
    for lang in langs:
        d = item[lang]
        eb = eyebrow_map.get(item['kind'], eyebrow_map['guide']).get(lang, 'Guide')
        ui_copy = {
            'zh': ('下载','‹ 首页','继续阅读','查看原片','这条成片的自动封面','原片版权属于原作者。此页展示已有公开案例的自动输出，不构成转发授权。','安装与故障排查','CLI / MCP 文档','模型配置文档','常见问题','官方来源与查证日期','快速上手','模板库','竞品对比','案例库','返回顶部 ↗'),
            'en': ('Download','‹ Home','Read next','View original source','Automatic cover for this output','The source belongs to its original creator. This page demonstrates an existing public output and does not grant redistribution rights.','Installation and troubleshooting','CLI / MCP documentation','Model configuration','Frequently asked questions','Official sources & verification date','Quickstart','Templates','Alternatives','Examples','Back to top ↗'),
            'es': ('Descargar gratis','‹ Inicio','Seguir leyendo','Ver video original','Portada automática de este clip','Los derechos del video original pertenecen a su creador. Esta página muestra un resultado público existente y no otorga derechos de redistribución.','Guía de instalación','Documentación CLI / MCP','Configuración de modelos','Preguntas frecuentes','Fuentes oficiales y fecha de verificación','Inicio rápido','Plantillas','Comparativas','Casos','Volver arriba ↗'),
        }[lang]
        c = {'title':d['title'], 'meta.desc':d['lede'], 'h1':d['title'].removesuffix(' | AutoClip'),
             'lede':d['lede'], 'download':ui_copy[0], 'back':('‹ 风格库' if lang=='zh' else '‹ Style Library') if item['kind']=='collection' else ui_copy[1], 'eyebrow':eb,
             'related':ui_copy[2], 'source':ui_copy[3], 'cover':ui_copy[4], 'rights':ui_copy[5],
             'install':ui_copy[6], 'cli':ui_copy[7], 'models':ui_copy[8],
             'nav_start':ui_copy[11], 'nav_tpl':ui_copy[12], 'nav_alt':ui_copy[13], 'nav_cases':ui_copy[14], 'back_top':ui_copy[15]}
        if item.get('template_ids'):
            c['wall_h'] = d.get('wall_heading') or ('本合集精选风格（悬停或点开查看参数与 CLI）' if lang == 'zh' else 'Featured styles in this collection')
            for ti, tid in enumerate(item['template_ids']):
                t = tpl_catalog[tid]
                c[f'tpl_{ti}_name'] = t['name'][lang]
                c[f'tpl_{ti}_desc'] = t['short_desc'][lang]
        if d.get('meta_note'):
            c['meta_note'] = d['meta_note']
        if d.get('verdict'):
            c['verdict_k'] = d['verdict'][0]
            c['verdict_p'] = d['verdict'][1]
        if d.get('table'):
            tbl = d['table']
            c['tbl_h'] = tbl['heading']
            if tbl.get('intro'):
                c['tbl_intro'] = tbl['intro']
            for ci, col in enumerate(tbl['columns']):
                c[f'tbl_c{ci}'] = col
            for ri, row in enumerate(tbl['rows']):
                for ci, cell in enumerate(row):
                    if isinstance(cell, dict):
                        c[f'tbl_r{ri}_c{ci}'] = cell['label']
                    else:
                        c[f'tbl_r{ri}_c{ci}'] = cell
            if tbl.get('note'):
                c['tbl_note'] = tbl['note']
        for i, sec in enumerate(d['sections']):
            if isinstance(sec, dict):
                c[f's{i}h'] = sec['h']
                if sec.get('p'):
                    c[f's{i}p'] = sec['p']
                for li, line in enumerate(sec.get('items') or []):
                    c[f's{i}i{li}'] = line
            else:
                h, p = sec
                c.update({f's{i}h':h, f's{i}p':p})
        if d.get('faq'):
            c['faq_h'] = d.get('faq_heading') or ui_copy[9]
            for fi, (fq, fa) in enumerate(d['faq'], 1):
                c[f'faq.{fi}.q'] = fq
                c[f'faq.{fi}.a'] = fa
        if d.get('sources'):
            c['sources_h'] = d.get('sources_heading') or ui_copy[10]
            for si, src in enumerate(d['sources']):
                c[f'src_{si}'] = src['label']
        for idx,fig in (item.get('figures') or {}).items():
            f = fig.get(lang) or fig['en']
            c.update({f's{idx}fig_src':f['src'], f's{idx}fig_alt':f['alt'], f's{idx}fig_cap':f['caption']})
        if item.get('original'):
            c['rights'] = '原创教程与合成旁白，可用于介绍 AutoClip，请保留来源标注。' if lang=='zh' else 'Original lesson with synthetic narration. Reuse to introduce AutoClip with source attribution.'
            c['srt'] = '下载配套 SRT' if lang=='zh' else 'Download matching SRT'
            c['receipt'] = '查看运行记录' if lang=='zh' else 'View run receipt'
            c['workflow'] = '55 秒流程演示（静音双语）' if lang=='zh' else '55-second workflow film (silent, bilingual)'
            c['library'] = '查看完整案例库' if lang=='zh' else 'Open the complete case library'
        for i,link in enumerate(item['links']):
            if isinstance(link, dict):
                c[f'link{i}'] = link.get(lang) or link['en']
            else:
                target_item = contents[link]
                c[f'link{i}'] = (target_item.get(lang) or target_item['en'])['title'].removesuffix(' | AutoClip')
        copies[lang]=c
    b = item[base_lang]
    c = copies[base_lang]
    header = folio_header(depth, langs, c)
    footer = folio_footer(depth, c)
    back_href = '../' if item['kind'] == 'collection' else depth
    main = (
        f'<a class="f-back" href="{back_href}" data-copy="back">{e(c["back"])}</a>'
        f'<div class="f-issue"><span data-copy="eyebrow">{e(c["eyebrow"])}</span></div>'
        f'<h1 data-copy="h1">{e(c["h1"])}</h1>'
    )
    release_doc = json.loads((ROOT/'data/release.json').read_text())
    release_ver = release_doc['version']
    entity_same_as = [
        'https://github.com/zhouxiaoka/autoclip',
        'https://docs.autoclip.tv/',
        'https://formulae.brew.sh/cask/autoclip',
        'https://github.com/zhouxiaoka/autoclip/releases',
    ]
    graph=[{'@type':'Article','headline':c['h1'],'description':c['lede'],'inLanguage':'zh-CN',
            'datePublished':updated,'dateModified':updated,'url':SITE+path,
            'author':{'@type':'Organization','@id':SITE+'#org','name':'AutoClip','url':SITE,'sameAs':entity_same_as},
            'publisher':{'@type':'Organization','@id':SITE+'#org','name':'AutoClip','url':SITE,'sameAs':entity_same_as},
            'mainEntityOfPage':SITE+path}]
    if item['kind'] in ('alternative', 'guide', 'collection'):
        graph.append({
            '@type': 'SoftwareApplication',
            '@id': SITE + '#app',
            'name': 'AutoClip',
            'alternateName': ['AutoClip Desktop', 'zhouxiaoka/autoclip'],
            'applicationCategory': 'MultimediaApplication',
            'operatingSystem': 'macOS 13+ (Apple Silicon), Windows 10/11 (x64)',
            'softwareVersion': release_ver,
            'license': 'https://opensource.org/licenses/MIT',
            'isAccessibleForFree': True,
            'url': SITE,
            'sameAs': entity_same_as,
            'softwareHelp': 'https://docs.autoclip.tv/',
            'downloadUrl': 'https://github.com/zhouxiaoka/autoclip/releases/latest',
            'description': c['lede'],
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
        })
    if item.get('template_ids'):
        graph.append({
            '@type': 'ItemList',
            'name': c['h1'],
            'description': c['lede'],
            'url': SITE + path,
            'numberOfItems': len(item['template_ids']),
            'itemListElement': [
                {
                    '@type': 'ListItem',
                    'position': idx,
                    'name': tpl_catalog[tid]['name'][base_lang],
                    'url': f'{SITE}templates/{tid}/',
                }
                for idx, tid in enumerate(item['template_ids'], 1)
            ],
        })
    if item['kind']=='case':
        case=json.loads((ROOT/'cases'/item['case_id']/'case.json').read_text())
        out=case['outputs'][0]
        media='' if out.get('serve')=='local' else MEDIA+item['case_id']+'/'
        main+=f'<video class="f-case-watch" controls playsinline preload="metadata" poster="{e(media+out["poster"])}"><source src="{e(media+out["video"])}" type="video/mp4"></video>'
        main+=f'<p class="f-source-note"><a href="{e(case["source"]["url"])}" target="_blank" rel="noopener" data-copy="source">{e(c["source"])}</a> · <span data-copy="rights">{e(c["rights"])}</span></p>'
        graph.append({'@type':'VideoObject','name':c['h1'],'description':c['lede'],'inLanguage':'zh-CN',
                      'thumbnailUrl':media+out['poster'],'contentUrl':media+out['video'],
                      'uploadDate':case['added']+'T00:00:00+08:00','duration':f'PT{out["duration_sec"]}S','url':SITE+path})
    main+=f'<p class="f-lede" data-copy="lede">{e(c["lede"])}</p>'
    if b.get('meta_note'):
        main+=f'<p class="f-article-meta" data-copy="meta_note">{e(c["meta_note"])}</p>'
    if b.get('verdict'):
        main+=f'<aside class="f-verdict-box"><span class="f-verdict-k" data-copy="verdict_k">{e(c["verdict_k"])}</span><p data-copy="verdict_p">{e(c["verdict_p"])}</p></aside>'
    if item.get('template_ids'):
        cards = []
        for ti, tid in enumerate(item['template_ids']):
            t = tpl_catalog[tid]
            poster = f'{e(t["poster_url"])}?v=102' if t.get('poster_url') else ''
            img_html = f'<img src="{poster}" alt="{e(t["name"][base_lang])}" loading="lazy">' if poster else ''
            cards.append(
                f'<a class="f-col-card" href="../{e(tid)}/">'
                f'<div class="f-col-poster">{img_html}</div>'
                f'<strong data-copy="tpl_{ti}_name">{e(c[f"tpl_{ti}_name"])}</strong>'
                f'<code>{e(tid)}</code>'
                f'<span data-copy="tpl_{ti}_desc">{e(c[f"tpl_{ti}_desc"])}</span>'
                f'</a>'
            )
        main += f'<section class="f-article-sec is-major" id="styles"><h2 data-copy="wall_h">{e(c["wall_h"])}</h2><div class="f-col-wall">{"".join(cards)}</div></section>'
    if b.get('table'):
        tbl = b['table']
        thead = ''.join(f'<th scope="col" data-copy="tbl_c{ci}">{e(c[f"tbl_c{ci}"])}</th>' for ci in range(len(tbl['columns'])))
        tbody_rows = []
        for ri, row in enumerate(tbl['rows']):
            cells = []
            for ci, cell in enumerate(row):
                key = f'tbl_r{ri}_c{ci}'
                if isinstance(cell, dict):
                    cells.append(f'<td><a href="{e(cell["url"])}" target="_blank" rel="noopener" data-copy="{key}">{e(c[key])}</a></td>')
                else:
                    cells.append(f'<td data-copy="{key}">{e(c[key])}</td>')
            tbody_rows.append('<tr>' + ''.join(cells) + '</tr>')
        intro_html = f'<p data-copy="tbl_intro">{e(c["tbl_intro"])}</p>' if tbl.get('intro') else ''
        note_html = f'<p class="f-table-note" data-copy="tbl_note">{e(c["tbl_note"])}</p>' if tbl.get('note') else ''
        main+=f'<section class="f-article-sec is-major" id="comparison"><h2 data-copy="tbl_h">{e(c["tbl_h"])}</h2>{intro_html}<div class="f-table-wrap"><table class="f-table"><thead><tr>{thead}</tr></thead><tbody>{"".join(tbody_rows)}</tbody></table></div>{note_html}</section>'
    figures = item.get('figures') or {}
    for i, sec in enumerate(b['sections']):
        fig_html = ''
        if str(i) in figures:
            fig = figures[str(i)].get(base_lang) or figures[str(i)]['en']
            fig_html = (
                f'<figure>'
                f'<img src="{e(fig["src"])}" data-copy-src="s{i}fig_src" data-copy-alt="s{i}fig_alt" '
                f'alt="{e(fig["alt"])}" loading="lazy">'
                f'<figcaption data-copy="s{i}fig_cap">{e(fig["caption"])}</figcaption>'
                f'</figure>'
            )
        if isinstance(sec, dict):
            p_html = f'<p data-copy="s{i}p">{e(c[f"s{i}p"])}</p>' if sec.get('p') else ''
            list_html = ''
            if sec.get('items'):
                tag_name = 'ol' if sec.get('ordered') else 'ul'
                cls = 'f-ordered' if sec.get('ordered') else 'f-list'
                lis = ''.join(f'<li data-copy="s{i}i{li}">{e(c[f"s{i}i{li}"])}</li>' for li in range(len(sec['items'])))
                list_html = f'<{tag_name} class="{cls}">{lis}</{tag_name}>'
            main+=f'<section class="f-article-sec"><h2 data-copy="s{i}h">{e(c[f"s{i}h"])}</h2>{p_html}{list_html}{fig_html}</section>'
        else:
            main+=f'<section class="f-article-sec"><h2 data-copy="s{i}h">{e(c[f"s{i}h"])}</h2><p data-copy="s{i}p">{e(c[f"s{i}p"])}</p>{fig_html}</section>'
        if i==2 and item['kind']=='case':
            main+=f'<figure class="f-output-cover"><img src="{e(media+out["cover"])}" alt="{e(out.get("post",{}).get("title",c["h1"]))}" loading="lazy"><figcaption data-copy="cover">{e(c["cover"])}</figcaption></figure>'
    if b.get('faq'):
        faq_items = []
        faq_ld = []
        for fi in range(1, len(b['faq']) + 1):
            faq_items.append(f'<details><summary data-copy="faq.{fi}.q">{e(c[f"faq.{fi}.q"])}</summary><p data-copy="faq.{fi}.a">{e(c[f"faq.{fi}.a"])}</p></details>')
            faq_ld.append({'@type':'Question','name':c[f'faq.{fi}.q'],'acceptedAnswer':{'@type':'Answer','text':c[f'faq.{fi}.a']}})
        main+=f'<section class="f-article-sec is-major" id="faq"><h2 data-copy="faq_h">{e(c["faq_h"])}</h2><div class="f-article-faq">{"".join(faq_items)}</div></section>'
        graph.append({'@type':'FAQPage','inLanguage':'zh-CN','url':SITE+path+'#faq','mainEntity':faq_ld})
    if b.get('sources'):
        src_lis = ''.join(f'<li><a href="{e(src["url"])}" target="_blank" rel="noopener" data-copy="src_{si}">{e(c[f"src_{si}"])}</a></li>' for si, src in enumerate(b['sources']))
        main+=f'<section class="f-sources"><h2 data-copy="sources_h">{e(c["sources_h"])}</h2><ul>{src_lis}</ul></section>'
    main+=f'<nav class="f-related"><div class="f-folio"><span class="f-folio-left" data-copy="related">{e(c["related"])}</span></div><div class="f-related-links">'
    for i,link in enumerate(item['links']):
        href = link['href'] if isinstance(link, dict) else link
        main+=f'<a href="{depth}{href}" data-copy="link{i}">{e(c[f"link{i}"])}</a>'
    main+='</div></nav><div class="f-resources">'
    if item.get('original'):
        for key,file in [('srt','source.srt'),('receipt','run-receipt.json'),('workflow','workflow-55s.mp4')]:
            main+=f'<a href="{e(media+file)}" data-copy="{key}">{e(c[key])}</a>'
        main+=f'<a href="{depth}cases/" data-copy="library">{e(c["library"])}</a>'
    for key,file in [('install','USER_INSTALLATION_GUIDE.md'),('models','MULTI_LLM_PROVIDER_GUIDE.md'),('cli','CLI_AND_MCP.md')]:
        main+=f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/{file}" target="_blank" rel="noopener" data-copy="{key}">{e(c[key])}</a>'
    main+=f'</div><div class="f-article-cta"><a class="f-btn" href="{depth}#download" data-copy="download">{e(c["download"])}</a></div>'
    og_img = f'{SITE}img/og-templates-zh.png' if item['kind'] == 'collection' else f'{SITE}img/og.png'
    article_cls = 'f-article f-article-wide' if item['kind'] == 'collection' else 'f-article'
    return f'''<!DOCTYPE html>
<html lang="zh-CN" data-media-origin="https://pub-3fb92949b9c2480b89feec5ec03f3540.r2.dev"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c['title'])}</title><meta name="description" content="{e(c['lede'])}">
<link rel="canonical" href="{SITE+path}"><meta property="og:title" content="{e(c['title'])}"><meta property="og:description" content="{e(c['lede'])}"><meta property="og:url" content="{SITE+path}"><meta property="og:type" content="article"><meta property="og:locale" content="zh_CN"><meta property="og:image" content="{og_img}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(c['title'])}"><meta name="twitter:description" content="{e(c['lede'])}"><meta name="twitter:image" content="{og_img}">
<meta name="theme-color" content="#f8f6ef">
<link rel="icon" href="{depth}logo.svg"><link rel="stylesheet" href="{depth}assets/folio/subpage.css?v=2026-12-18">
<script type="application/ld+json">{json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)}</script>
</head><body>{header}<main class="f-article-main"><article class="{article_cls}">{main}</article></main>{footer}
<script>window.INNER_COPY = {json.dumps(copies,ensure_ascii=False)};</script>
<script src="{depth}assets/inner-page.js"></script><script src="{depth}assets/footer.js"></script><script src="{depth}assets/analytics-config.js"></script><script src="{depth}assets/analytics.js"></script>
</body></html>
'''


def build(check=False):
    contents=json.loads((ROOT/'data/growth-content.json').read_text())
    changed=[]
    # Compare against the generated static zh form, so check mode is reproducible.
    from build_search_pages import Render, catalogs, schema
    footer=catalogs()['footer']['zh']
    for path,item in contents.items():
        raw=render(path,item,contents)
        copy=json.loads(re.search(r'window.INNER_COPY = ([\s\S]*?);</script>',raw)[1])['zh']
        source=path+'index.html'
        raw=re.sub(r'\s*</head>', '</head>', raw)
        p=Render(source,source,'zh',copy,footer);p.feed(schema(raw,'zh',copy,source));text=''.join(p.out)
        target=ROOT/source
        if not target.exists() or target.read_text()!=text:
            changed.append(source)
            if not check:target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text)
    if changed:print(('Out of date: ' if check else 'Updated: ')+', '.join(changed))
    return bool(changed)
