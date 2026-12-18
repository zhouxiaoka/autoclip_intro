"""Generate crawlable zh/en HTML from the site's existing translation catalogs.

Run after copy/release changes; --check verifies checked-in pages are current.
No network access or third-party dependencies are needed.
"""
import argparse
import html
import json
import os
from pathlib import Path
import re
import subprocess
from html.parser import HTMLParser
from urllib.parse import urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://autoclip.tv/'
SOCIAL_IMAGE_ZH = SITE + 'img/og.png'
SOCIAL_IMAGE_ALT_ZH = 'AutoClip — 一个链接，一键出片的开源 AI 视频剪辑工具'
SOCIAL_IMAGE_EN = SITE + 'img/og-en.png'
SOCIAL_IMAGE_ALT_EN = 'AutoClip — Turn long videos & streams into clips, automatically'
SOCIAL_IMAGE_TPL_ZH = SITE + 'img/og-templates-zh.png'
SOCIAL_IMAGE_TPL_EN = SITE + 'img/og-templates-en.png'
SOURCES = ['index.html', 'cases/index.html', 'use-cases/podcast/index.html',
           'use-cases/course/index.html',
           'features/publish/index.html', 'features/auto-cover/index.html',
           'features/style-cloner/index.html', 'templates/index.html',
           'features/game-streams/index.html', 'wrapped/index.html']
SOURCES += [p+'index.html' for p in json.loads((ROOT/'data/growth-content.json').read_text())]
ES_SOURCES = {'index.html', 'guides/first-clips/index.html', 'use-cases/podcast/index.html', 'alternatives/opusclip/index.html'}
ES_ROUTES = {'', 'guides/first-clips/', 'use-cases/podcast/', 'alternatives/opusclip/'}
ROUTES = {str(Path(p).parent).replace('.', '') + ('/' if Path(p).parent != Path('.') else '') for p in SOURCES}
ROUTES.update({'blog/'})
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}


def catalogs():
    code = r"""
const fs=require('node:fs'),vm=require('node:vm');
const home=fs.readFileSync('index.html','utf8');
const script=home.match(/<script>([\s\S]*?)<\/script>/)[1];
const context={};vm.runInNewContext(script.slice(script.indexOf('  var T ='),script.indexOf('  var isWin')),context);
const footer=fs.readFileSync('assets/footer.js','utf8');
const f={};vm.runInNewContext(footer.slice(footer.indexOf('const C='),footer.indexOf('function apply'))+';globalThis.copy=C',f);
const pages={};for(const p of process.argv.slice(1)){
 if(!fs.existsSync(p))continue;
 const h=fs.readFileSync(p,'utf8'),s=h.match(/<script>window.INNER_COPY\s*=([\s\S]*?)<\/script>/);
 if(s){const c={window:{}};vm.runInNewContext('window.INNER_COPY='+s[1],c);pages[p]=c.window.INNER_COPY;}
 else if(p==='cases/index.html') {const t=h.match(/<script>([\s\S]*?)<\/script>/)[1],c={};vm.runInNewContext(t.slice(t.indexOf('  var COPY ='),t.indexOf('  var ATTR')),c);pages[p]=c.COPY;}
 else if(p==='features/style-cloner/index.html') {const t=h.match(/<script>([\s\S]*?)<\/script>/)[1],c={};vm.runInNewContext(t.slice(t.indexOf('  var COPY ='),t.indexOf('  function detectLang')),c);pages[p]=c.COPY;}
 else if(p==='templates/index.html') {const t=h.match(/<script>([\s\S]*?)<\/script>/)[1],c={};vm.runInNewContext(t.slice(t.indexOf('const COPY ='),t.indexOf('const CATS ='))+';globalThis.COPY=COPY;',c);pages[p]=c.COPY;}
 else if(p==='features/game-streams/index.html') {const t=fs.readFileSync('features/game-streams/launch.js','utf8'),c={};vm.runInNewContext(t.slice(t.indexOf('  const COPY ='),t.indexOf('  const SOURCES ='))+';globalThis.COPY=COPY;',c);pages[p]=c.COPY;}
}
process.stdout.write(JSON.stringify({home:context.T,footer:f.copy,pages}));
"""
    return json.loads(subprocess.check_output(['node','-e',code,*SOURCES],cwd=ROOT,text=True))


def route(path):
    return str(Path(path).parent).replace('.', '') + ('/' if Path(path).parent != Path('.') else '')


def relocate(value, source, destination, language, tag):
    """Rewrite a relative URL for the page that will contain it."""
    u = urlsplit(value)
    if u.scheme or u.netloc or not u.path or u.path.startswith('/'):
        return value
    target = os.path.normpath(os.path.join(os.path.dirname(source), u.path))
    normalized = target.removesuffix('/index.html') + '/' if target != '.' else ''
    if tag == 'a' and language == 'en' and normalized in ROUTES:
        target = 'en/' + normalized
    elif tag == 'a' and language == 'es' and normalized in ES_ROUTES:
        target = 'es/' + normalized
    elif tag == 'a' and language == 'es' and normalized in ROUTES:
        target = 'en/' + normalized
    elif tag == 'a' and language in ('en', 'es') and normalized == 'guides/publish/':
        u = u._replace(query=f'lang={language}')
    rel = os.path.relpath(target, os.path.dirname(destination) or '.')
    if u.path.endswith('/') or target.endswith('/') or target == '.': rel += '/'
    return urlunsplit(('', '', rel, u.query, u.fragment))


class Render(HTMLParser):
    def __init__(self, source, destination, language, copy, footer):
        super().__init__(convert_charrefs=False)
        self.source, self.destination, self.language = source, destination, language
        self.copy, self.footer = copy, footer
        self.out, self.skip = [], 0
        self.page = route(source)
        self.canonical = SITE + (f'{language}/' if language != 'zh' else '') + self.page

    def link(self, value, tag, key):
        if value == 'https://docs.autoclip.tv/cn/introduction' and self.language in ('en', 'es'):
            return f'https://docs.autoclip.tv/{self.language}/introduction'
        return relocate(value, self.source, self.destination, self.language, tag)

    def handle_starttag(self, tag, attrs):
        if self.skip:
            if tag not in VOID: self.skip += 1
            return
        a = dict(attrs)
        if tag == 'link' and a.get('rel') == 'alternate' and 'hreflang' in a: return
        if tag == 'html':
            a['lang'] = 'zh-CN' if self.language == 'zh' else self.language
            a['data-static-language'] = self.language
            a['data-source-path'] = self.page
        if tag == 'link' and a.get('rel') == 'canonical': a['href'] = self.canonical
        if a.get('data-copy-src') and self.copy.get(a['data-copy-src']):
            a['src'] = self.copy[a['data-copy-src']]
        if a.get('data-copy-alt') and self.copy.get(a['data-copy-alt']):
            a['alt'] = self.copy[a['data-copy-alt']]
        if a.get('data-i-placeholder') and self.copy.get(a['data-i-placeholder']):
            a['placeholder'] = self.copy[a['data-i-placeholder']]
        for key in ('href','src','poster'):
            if key in a and not (tag == 'link' and a.get('rel') == 'canonical'):
                a[key] = self.link(a[key], tag, key)
        if tag == 'link' and a.get('rel') == 'stylesheet' and 'fonts.googleapis.com/css2' in a.get('href', ''):
            if self.language != 'zh':
                a['href'] = re.sub(r'&(?:amp;)?family=Noto\+(?:Sans|Serif)\+SC:[^&]+', '', a['href'])
            a['media'] = 'print'
            a['onload'] = "this.media='all'"
        if tag == 'nav' and self.language == 'en':
            if a.get('aria-label') == '主导航': a['aria-label'] = 'Main navigation'
            elif a.get('aria-label') == '页脚': a['aria-label'] = 'Footer'
        elif tag == 'nav' and self.language == 'es':
            if a.get('aria-label') == '主导航': a['aria-label'] = 'Navegación principal'
            elif a.get('aria-label') == '页脚': a['aria-label'] = 'Pie de página'
        if tag == 'meta':
            name = a.get('name') or a.get('property')
            title = self.copy.get('title', '')
            description = self.copy.get('meta.desc') or self.copy.get('lede', '')
            if name == 'description' and description: a['content'] = description
            if name in ('og:description', 'twitter:description') and description: a['content'] = description
            if name in ('og:title', 'twitter:title') and title: a['content'] = title
            if name == 'og:locale': a['content'] = {'zh': 'zh_CN', 'en': 'en_US', 'es': 'es_ES'}.get(self.language, 'en_US')
            if name == 'og:locale:alternate': a['content'] = 'en_US' if self.language != 'en' else 'zh_CN'
            if name in ('og:image', 'twitter:image'):
                if self.language != 'zh' and a.get('content') == SOCIAL_IMAGE_ZH:
                    a['content'] = SOCIAL_IMAGE_EN
                elif self.language == 'zh' and a.get('content') == SOCIAL_IMAGE_EN:
                    a['content'] = SOCIAL_IMAGE_ZH
                elif self.language != 'zh' and a.get('content') == SOCIAL_IMAGE_TPL_ZH:
                    a['content'] = SOCIAL_IMAGE_TPL_EN
                elif self.language == 'zh' and a.get('content') == SOCIAL_IMAGE_TPL_EN:
                    a['content'] = SOCIAL_IMAGE_TPL_ZH
            if name in ('og:image:alt', 'twitter:image:alt'):
                a['content'] = SOCIAL_IMAGE_ALT_ZH if self.language == 'zh' else SOCIAL_IMAGE_ALT_EN
            if name == 'og:url': a['content'] = self.canonical
        if tag == 'option' and a.get('value') in ('zh','en','es'):
            a.pop('selected', None)
            if a['value'] == self.language: a['selected'] = None
        self.out.append('<' + tag + ''.join(' '+k+(('="'+html.escape(v,quote=True)+'"') if v is not None else '') for k,v in a.items()) + '>')
        key = a.get('data-i18n') or a.get('data-i18n-html') or a.get('data-copy') or a.get('data-copy-html') or a.get('data-i')
        value = self.footer.get(a['data-f']) if a.get('data-f') else self.copy.get(key)
        if tag == 'title': value = self.copy.get('title')
        if value is not None and tag not in VOID:
            if 'data-i18n-html' in a or 'data-copy-html' in a:
                value = re.sub(r'(href|src)="([^"]+)"', lambda m: m[1]+'="'+self.link(m[2],'a',m[1])+'"', value)
                self.out.append(value)
            else: self.out.append(html.escape(value))
            self.skip = 1

    def handle_endtag(self, tag):
        if self.skip:
            self.skip -= 1
            if not self.skip: self.out.append('</'+tag+'>')
            return
        if tag == 'head':
            es_alt = '\n<link rel="alternate" hreflang="es" href="'+SITE+'es/'+self.page+'">' if self.page in ES_ROUTES else ''
            self.out.append('\n<link rel="alternate" hreflang="zh-CN" href="'+SITE+self.page+'">\n<link rel="alternate" hreflang="en" href="'+SITE+'en/'+self.page+'">'+es_alt+'\n<link rel="alternate" hreflang="x-default" href="'+SITE+'en/'+self.page+'">\n')
            asset = os.path.relpath('assets/language-routing.js',os.path.dirname(self.destination) or '.')
            self.out.append('<script src="'+asset+'"></script>\n')
        self.out.append('</'+tag+'>')

    def handle_startendtag(self, tag, attrs):
        if self.skip: return
        self.handle_starttag(tag, attrs)
        if tag not in VOID: self.handle_endtag(tag)

    def handle_data(self, data):
        if not self.skip: self.out.append(data)
    def handle_entityref(self, name):
        if not self.skip: self.out.append('&'+name+';')
    def handle_charref(self, name):
        if not self.skip: self.out.append('&#'+name+';')
    def handle_comment(self, data):
        if not self.skip: self.out.append('<!--'+data+'-->')
    def handle_decl(self, data): self.out.append('<!'+data+'>')


def schema(text, language, copy, source='index.html'):
    prefix = f'{language}/' if language != 'zh' else ''
    in_lang = 'zh-CN' if language == 'zh' else language
    def replace(m):
        d = json.loads(m[1])
        for item in d.get('@graph', []):
            if item['@type'] in ('Article','VideoObject'):
                item['inLanguage'] = in_lang
                item['url'] = SITE + prefix + route(source)
                item['description'] = copy['lede']
                if item['@type'] == 'Article':
                    item['headline'] = copy['h1'];item['mainEntityOfPage'] = item['url']
                else:
                    item['name'] = copy['h1']
                    dest = source if language == 'zh' else prefix+source
                    for key in ('contentUrl', 'thumbnailUrl'):
                        if item.get(key): item[key] = relocate(item[key], source, dest, language, 'video')
            if item['@type'] == 'SoftwareApplication':
                item['description'] = copy.get('meta.desc') or copy.get('lede', item.get('description', ''))
                rel_match = re.search(r"var REL = .*?v([\d.]+)/", text)
                item['softwareVersion'] = rel_match.group(1) if rel_match else json.loads((ROOT/'data/release.json').read_text())['version']
                if item.get('screenshot') in (SOCIAL_IMAGE_ZH, SOCIAL_IMAGE_EN):
                    item['screenshot'] = SOCIAL_IMAGE_EN if language != 'zh' else SOCIAL_IMAGE_ZH
            if item['@type'] == 'ItemList':
                if source == 'templates/index.html':
                    tpl_data = json.loads((ROOT / 'data/templates-seo.json').read_text(encoding='utf-8'))['templates']
                    item['name'] = copy.get('title', item.get('name', ''))
                    item['description'] = copy.get('meta.desc', item.get('description', ''))
                    item['url'] = SITE + prefix + route(source)
                    item['numberOfItems'] = len(tpl_data)
                    item['itemListElement'] = [
                        {
                            '@type': 'ListItem',
                            'position': idx,
                            'name': t['name'].get(language, t['name']['en']),
                            'url': f"{SITE}{prefix}templates/{t['id']}/",
                        }
                        for idx, t in enumerate(tpl_data, 1)
                    ]
                else:
                    item['name'] = copy.get('h1', item.get('name', ''))
                    item['description'] = copy.get('lede', item.get('description', ''))
                    item['url'] = SITE + prefix + route(source)
                    for idx, el in enumerate(item.get('itemListElement') or []):
                        if copy.get(f'tpl_{idx}_name'):
                            el['name'] = copy[f'tpl_{idx}_name']
                        if el.get('url', '').startswith(SITE + 'templates/'):
                            slug = el['url'].removeprefix(SITE + 'templates/')
                            el['url'] = f'{SITE}{prefix}templates/{slug}'
            if item['@type'] == 'FAQPage':
                item['inLanguage'] = in_lang
                item['url'] = SITE + prefix + route(source) + '#faq'
                if source == 'index.html':
                    item['mainEntity'] = [{'@type':'Question','name':copy[f'faq.{i}.q'],'acceptedAnswer':{'@type':'Answer','text':copy[f'faq.{i}.a']}} for i in (1,2,3)]
                else:
                    qs = []
                    idx = 1
                    while f'faq.{idx}.q' in copy and f'faq.{idx}.a' in copy:
                        qs.append({'@type':'Question','name':copy[f'faq.{idx}.q'],'acceptedAnswer':{'@type':'Answer','text':copy[f'faq.{idx}.a']}})
                        idx += 1
                    if qs:
                        item['mainEntity'] = qs
        return '<script type="application/ld+json">\n'+json.dumps(d,ensure_ascii=False,indent=2)+'\n</script>'
    return re.sub(r'<script type="application/ld\+json">([\s\S]*?)</script>',replace,text)


def build(check=False):
    from build_growth_content import build as build_content
    from build_blog import public_routes, build as build_blog
    from build_template_pages import template_routes, build as build_templates
    ROUTES.update(public_routes())
    ROUTES.update(template_routes())
    content_changed = build_content(check)
    c = catalogs()
    research_changed = build_blog(check, c['footer'], c['home'])
    templates_changed = build_templates(check, c['footer'])
    growth_contents = json.loads((ROOT/'data/growth-content.json').read_text())
    from build_growth_content import render as render_growth
    changed = []
    for source in SOURCES:
        text = (ROOT/source).read_text()
        # Routing script is emitted once and remains reproducible after repeated runs.
        text = re.sub(r'\s*<script src="[^"]*assets/language-routing\.js"></script>', '', text)
        text = re.sub(r'\s*<link rel="alternate"[^>]*hreflang[^>]*>', '', text)
        text = re.sub(r'\s*</head>', '</head>', text)
        langs = ('zh', 'en', 'es') if source in ES_SOURCES else ('zh', 'en')
        for language in langs:
            destination = source if language == 'zh' else f'{language}/{source}'
            src_html = text
            if language == 'es' and route(source) in growth_contents:
                src_html = render_growth(route(source), growth_contents[route(source)], growth_contents, base_lang='es')
                src_html = re.sub(r'\s*</head>', '</head>', src_html)
            copy = c['home'][language] if source == 'index.html' else c['pages'].get(source,{}).get(language,{})
            content = schema(src_html,language,copy,source)
            parser = Render(source,destination,language,copy,c['footer'][language]); parser.feed(content)
            result = ''.join(parser.out)
            target = ROOT/destination
            if not target.exists() or target.read_text() != result:
                changed.append(destination)
                if not check:
                    target.parent.mkdir(parents=True,exist_ok=True);target.write_text(result)
    if changed: print(('Out of date: ' if check else 'Updated: ')+', '.join(changed))
    else: print('Search pages are current')
    return bool(changed) or content_changed or research_changed or templates_changed if check else False


if __name__ == '__main__':
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--check',action='store_true')
    raise SystemExit(build(ap.parse_args().check))
