"""Build substantive guides and evidence pages from reviewed bilingual content."""
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://autoclip.tv/'
MEDIA = 'https://pub-3fb92949b9c2480b89feec5ec03f3540.r2.dev/cases/'


def e(value):
    return html.escape(str(value), quote=True)


def render(path, item, contents, base_lang='zh'):
    depth = '../' * len([p for p in path.split('/') if p])
    shell = (ROOT/'use-cases/podcast/index.html').read_text()
    header = re.search(r'<header[\s\S]*?</header>', shell)[0].replace('../../', depth)
    footer = re.search(r'<footer[\s\S]*?</footer>', shell)[0]
    for old,new in [('href="./"','href="../../use-cases/podcast/"'),('href="../course/"','href="../../use-cases/course/"')]:
        footer=footer.replace(old,new)
    footer = footer.replace('../../', depth)
    copies = {}
    is_paper = item['kind'] == 'alternative' or item.get('surface') == 'paper' or base_lang == 'es'
    updated = item.get('updated', '2026-12-04' if base_lang == 'es' else '2026-10-02')
    eyebrow_map = {
        'case': {'zh': '实测案例', 'en': 'Recorded case', 'es': 'Caso real'},
        'guide': {'zh': '使用教程', 'en': 'Guide', 'es': 'Guía rápida'},
        'alternative': {'zh': '客观对比', 'en': 'Comparison', 'es': 'Comparativa'},
    }
    langs = [l for l in ('zh', 'en', 'es') if l in item]
    for lang in langs:
        d = item[lang]
        eb = eyebrow_map.get(item['kind'], eyebrow_map['guide']).get(lang, 'Guide')
        ui_copy = {
            'zh': ('下载','‹ 首页','继续阅读','查看原片','这条成片的自动封面','原片版权属于原作者。此页展示已有公开案例的自动输出，不构成转发授权。','安装与故障排查','CLI / MCP 文档','模型配置文档','常见问题','官方来源与查证日期'),
            'en': ('Download','‹ Home','Read next','View original source','Automatic cover for this output','The source belongs to its original creator. This page demonstrates an existing public output and does not grant redistribution rights.','Installation and troubleshooting','CLI / MCP documentation','Model configuration','Frequently asked questions','Official sources & verification date'),
            'es': ('Descargar gratis','‹ Inicio','Seguir leyendo','Ver video original','Portada automática de este clip','Los derechos del video original pertenecen a su creador. Esta página muestra un resultado público existente y no otorga derechos de redistribución.','Guía de instalación','Documentación CLI / MCP','Configuración de modelos','Preguntas frecuentes','Fuentes oficiales y fecha de verificación'),
        }[lang]
        c = {'title':d['title'], 'meta.desc':d['lede'], 'h1':d['title'].removesuffix(' | AutoClip'),
             'lede':d['lede'], 'download':ui_copy[0], 'back':ui_copy[1], 'eyebrow':eb,
             'related':ui_copy[2], 'source':ui_copy[3], 'cover':ui_copy[4], 'rights':ui_copy[5],
             'install':ui_copy[6], 'cli':ui_copy[7], 'models':ui_copy[8]}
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
    main = f'<a class="back" href="{depth}" data-copy="back">{e(c["back"])}</a><span class="eyebrow" data-copy="eyebrow">{c["eyebrow"]}</span><h1 data-copy="h1">{e(c["h1"])}</h1>'
    release_ver = json.loads((ROOT/'data/release.json').read_text())['version']
    graph=[{'@type':'Article','headline':c['h1'],'description':c['lede'],'inLanguage':'zh-CN',
            'datePublished':updated,'dateModified':updated,'url':SITE+path,
            'author':{'@type':'Organization','name':'AutoClip','url':SITE},
            'mainEntityOfPage':SITE+path}]
    if item['kind'] in ('alternative', 'guide'):
        graph.append({
            '@type': 'SoftwareApplication',
            'name': 'AutoClip',
            'applicationCategory': 'MultimediaApplication',
            'operatingSystem': 'macOS 13+ (Apple Silicon), Windows 10/11 (x64)',
            'softwareVersion': release_ver,
            'license': 'https://opensource.org/licenses/MIT',
            'url': SITE,
            'downloadUrl': 'https://github.com/zhouxiaoka/autoclip/releases/latest',
            'description': c['lede'],
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
        })
    if item['kind']=='case':
        case=json.loads((ROOT/'cases'/item['case_id']/'case.json').read_text())
        out=case['outputs'][0]
        media='' if out.get('serve')=='local' else MEDIA+item['case_id']+'/'
        main+=f'<video class="case-watch" controls playsinline preload="metadata" poster="{e(media+out["poster"])}"><source src="{e(media+out["video"])}" type="video/mp4"></video>'
        main+=f'<p class="source-note"><a href="{e(case["source"]["url"])}" target="_blank" rel="noopener" data-copy="source">{c["source"]}</a> · <span data-copy="rights">{c["rights"]}</span></p>'
        graph.append({'@type':'VideoObject','name':c['h1'],'description':c['lede'],'inLanguage':'zh-CN',
                      'thumbnailUrl':media+out['poster'],'contentUrl':media+out['video'],
                      'uploadDate':case['added']+'T00:00:00+08:00','duration':f'PT{out["duration_sec"]}S','url':SITE+path})
    main+=f'<p class="lede" data-copy="lede">{e(c["lede"])}</p>'
    if b.get('meta_note'):
        main+=f'<p class="article-meta" data-copy="meta_note">{e(c["meta_note"])}</p>'
    if b.get('verdict'):
        main+=f'<aside class="article-verdict"><span class="verdict-k" data-copy="verdict_k">{e(c["verdict_k"])}</span><p data-copy="verdict_p">{e(c["verdict_p"])}</p></aside>'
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
        note_html = f'<p class="article-table-note" data-copy="tbl_note">{e(c["tbl_note"])}</p>' if tbl.get('note') else ''
        main+=f'<section class="article-section" id="comparison"><h2 data-copy="tbl_h">{e(c["tbl_h"])}</h2>{intro_html}<div class="article-table-wrap"><table class="article-table"><thead><tr>{thead}</tr></thead><tbody>{"".join(tbody_rows)}</tbody></table></div>{note_html}</section>'
    figures = item.get('figures') or {}
    for i, sec in enumerate(b['sections']):
        fig_html = ''
        if str(i) in figures:
            fig = figures[str(i)].get(base_lang) or figures[str(i)]['en']
            fig_html = (
                f'<figure style="margin:18px 0 0;">'
                f'<img src="{e(fig["src"])}" data-copy-src="s{i}fig_src" data-copy-alt="s{i}fig_alt" '
                f'alt="{e(fig["alt"])}" loading="lazy" '
                f'style="width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--line,rgba(0,0,0,0.08));">'
                f'<figcaption style="margin-top:8px;font-size:13px;color:var(--muted,#666);" data-copy="s{i}fig_cap">{e(fig["caption"])}</figcaption>'
                f'</figure>'
            )
        if isinstance(sec, dict):
            p_html = f'<p data-copy="s{i}p">{e(c[f"s{i}p"])}</p>' if sec.get('p') else ''
            list_html = ''
            if sec.get('items'):
                tag_name = 'ol' if sec.get('ordered') else 'ul'
                cls = 'article-steps' if sec.get('ordered') else 'article-list'
                lis = ''.join(f'<li data-copy="s{i}i{li}">{e(c[f"s{i}i{li}"])}</li>' for li in range(len(sec['items'])))
                list_html = f'<{tag_name} class="{cls}">{lis}</{tag_name}>'
            main+=f'<section class="article-section"><h2 data-copy="s{i}h">{e(c[f"s{i}h"])}</h2>{p_html}{list_html}{fig_html}</section>'
        else:
            main+=f'<section class="article-section"><h2 data-copy="s{i}h">{e(c[f"s{i}h"])}</h2><p data-copy="s{i}p">{e(c[f"s{i}p"])}</p>{fig_html}</section>'
        if i==2 and item['kind']=='case':
            main+=f'<figure class="output-cover"><img src="{e(media+out["cover"])}" alt="{e(out.get("post",{}).get("title",c["h1"]))}" loading="lazy"><figcaption data-copy="cover">{c["cover"]}</figcaption></figure>'
    if b.get('faq'):
        faq_items = []
        faq_ld = []
        for fi in range(1, len(b['faq']) + 1):
            faq_items.append(f'<details><summary data-copy="faq.{fi}.q">{e(c[f"faq.{fi}.q"])}</summary><p data-copy="faq.{fi}.a">{e(c[f"faq.{fi}.a"])}</p></details>')
            faq_ld.append({'@type':'Question','name':c[f'faq.{fi}.q'],'acceptedAnswer':{'@type':'Answer','text':c[f'faq.{fi}.a']}})
        main+=f'<section class="article-section" id="faq"><h2 data-copy="faq_h">{e(c["faq_h"])}</h2><div class="article-faq">{"".join(faq_items)}</div></section>'
        graph.append({'@type':'FAQPage','inLanguage':'zh-CN','url':SITE+path+'#faq','mainEntity':faq_ld})
    if b.get('sources'):
        src_lis = ''.join(f'<li><a href="{e(src["url"])}" target="_blank" rel="noopener" data-copy="src_{si}">{e(c[f"src_{si}"])}</a></li>' for si, src in enumerate(b['sources']))
        main+=f'<section class="article-sources"><h2 data-copy="sources_h">{e(c["sources_h"])}</h2><ul>{src_lis}</ul></section>'
    main+=f'<nav class="article-related"><h2 data-copy="related">{c["related"]}</h2>'
    for i,link in enumerate(item['links']):
        href = link['href'] if isinstance(link, dict) else link
        main+=f'<a href="{depth}{href}" data-copy="link{i}">{e(c[f"link{i}"])}</a>'
    main+='</nav><div class="article-resources">'
    if item.get('original'):
        for key,file in [('srt','source.srt'),('receipt','run-receipt.json'),('workflow','workflow-55s.mp4')]:
            main+=f'<a href="{e(media+file)}" data-copy="{key}">{c[key]}</a>'
        main+=f'<a href="{depth}cases/" data-copy="library">{c["library"]}</a>'
    for key,file in [('install','USER_INSTALLATION_GUIDE.md'),('models','MULTI_LLM_PROVIDER_GUIDE.md'),('cli','CLI_AND_MCP.md')]:
        main+=f'<a href="https://github.com/zhouxiaoka/autoclip/blob/main/docs/{file}" target="_blank" rel="noopener" data-copy="{key}">{c[key]}</a>'
    main+=f'</div><div class="inner-cta"><a class="btn btn-primary" href="{depth}#download" data-copy="download">下载</a></div>'
    body_cls = 'paper-article' if is_paper else 'cases-page'
    main_cls = 'article-main paper-main' if is_paper else 'stage article-main'
    return f'''<!DOCTYPE html>
<html lang="zh-CN" data-media-origin="https://pub-3fb92949b9c2480b89feec5ec03f3540.r2.dev"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(c['title'])}</title><meta name="description" content="{e(c['lede'])}">
<link rel="canonical" href="{SITE+path}"><meta property="og:title" content="{e(c['title'])}"><meta property="og:description" content="{e(c['lede'])}"><meta property="og:url" content="{SITE+path}"><meta property="og:type" content="article"><meta property="og:locale" content="zh_CN"><meta property="og:image" content="{SITE}img/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(c['title'])}"><meta name="twitter:description" content="{e(c['lede'])}"><meta name="twitter:image" content="{SITE}img/og.png">
<link rel="icon" href="{depth}logo.svg"><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Geist:wght@400;500;600&amp;family=Noto+Sans+SC:wght@400;500&amp;display=swap" rel="stylesheet"><link rel="stylesheet" href="{depth}tokens.css"><link rel="stylesheet" href="{depth}assets/home.css?v=2026-10-02-player"><link rel="stylesheet" href="{depth}assets/article.css">
<script type="application/ld+json">{json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)}</script>
</head><body class="{body_cls}"><div class="site-flow">{header}<main class="{main_cls}"><article class="container article-content">{main}</article></main>{footer}<div class="footer-reveal-end" aria-hidden="true"></div></div>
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
