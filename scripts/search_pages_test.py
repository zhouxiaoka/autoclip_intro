import json
from pathlib import Path
import re
import subprocess
import unittest
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT=Path(__file__).resolve().parents[1]


class SearchPages(unittest.TestCase):
    def test_generator_is_current_and_idempotent(self):
        subprocess.run(['python3',str(ROOT/'scripts/build_search_pages.py'),'--check'],cwd=ROOT,check=True)

    def test_english_pages_have_static_content_self_canonicals_and_real_language_pairs(self):
        from build_search_pages import SOURCES, ES_ROUTES, route
        for path in [route(source) for source in SOURCES]:
            p=ROOT/'en'/path/'index.html';text=p.read_text()
            body=text.split('<body',1)[1].split('<script',1)[0]
            self.assertRegex(text,r'<html lang="en"[^>]*data-static-language="en"')
            self.assertRegex(body,r'<h1[^>]*>[^<]*\S')
            self.assertNotRegex(body,r'<(?:h1|h3|p)[^>]*data-copy[^>]*>\s*</')
            self.assertIn('rel="canonical" href="https://autoclip.tv/en/'+path+'"',text)
            expected_hreflangs = ['zh-CN','en','es','x-default'] if path in ES_ROUTES else ['zh-CN','en','x-default']
            self.assertEqual(re.findall(r'hreflang="([^"]+)"',text),expected_hreflangs)
            self.assertIn('hreflang="zh-CN" href="https://autoclip.tv/'+path+'"',text)
            self.assertIn('hreflang="en" href="https://autoclip.tv/en/'+path+'"',text)
            if path in ES_ROUTES:
                self.assertIn('hreflang="es" href="https://autoclip.tv/es/'+path+'"',text)
            self.assertIn('hreflang="x-default" href="https://autoclip.tv/en/'+path+'"',text)
            if not path:self.assertIn('Cloud transcription, image generation and publishing-service fees are excluded.',body)

    def test_case_video_schema_matches_playable_output_and_sitemap_has_all_articles(self):
        from xml.etree import ElementTree
        entries=json.loads((ROOT/'data/growth-content.json').read_text())
        urls={x.text for x in ElementTree.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
        for path,item in entries.items():
            for language in ['zh','en']:
                prefix='en/' if language=='en' else ''
                url='https://autoclip.tv/'+prefix+path
                self.assertIn(url,urls)
                text=(ROOT/(prefix+path+'index.html')).read_text()
                graph=json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',text)[1])['@graph']
                article=next(x for x in graph if x['@type']=='Article')
                self.assertEqual(article['url'],url)
                self.assertEqual(article['headline'],item[language]['title'].removesuffix(' | AutoClip'))
                if item['kind']=='case':
                    video=next(x for x in graph if x['@type']=='VideoObject')
                    self.assertIn('src="'+video['contentUrl']+'"',text)
                    self.assertIn('poster="'+video['thumbnailUrl']+'"',text)
                    self.assertEqual(video['url'],url)

    def test_generated_pages_reference_existing_local_files(self):
        class Links(HTMLParser):
            def __init__(self):super().__init__();self.links=[]
            def handle_starttag(self,tag,attrs):
                d=dict(attrs)
                for k in ['href','src','poster']:
                    if d.get(k):self.links.append((tag,k,d[k]))
        for p in list((ROOT/'en').rglob('index.html')) + list((ROOT/'es').rglob('index.html')):
            links=Links();links.feed(p.read_text())
            for tag,key,value in links.links:
                u=urlsplit(value)
                if u.scheme or u.netloc or not u.path or u.path.startswith('/'):continue
                target=(p.parent/unquote(u.path)).resolve()
                self.assertTrue(target.exists(),str(p.relative_to(ROOT))+': '+value)
                if target.is_dir() and tag=='a':self.assertTrue((target/'index.html').exists(),value)

    def test_faq_schema_matches_visible_product_facts(self):
        for language in ['zh','en']:
            text=(ROOT/('en/index.html' if language=='en' else 'index.html')).read_text()
            d=json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',text)[1])
            faq=next(x for x in d['@graph'] if x['@type']=='FAQPage')
            for i,question in enumerate(faq['mainEntity'],1):
                # HTML entities are decoded by the parser, as crawlers see them.
                from html import unescape
                q=re.search(fr'data-i18n="faq.{i}.q">([^<]*)',text)[1]
                a=re.search(fr'data-i18n="faq.{i}.a">([^<]*)',text)[1]
                self.assertEqual(unescape(q),question['name']);self.assertEqual(unescape(a),question['acceptedAnswer']['text'])

    def test_homepage_social_cards_match_page_language_and_en_pages_use_english_og_image(self):
        import html
        from build_search_pages import SOCIAL_IMAGE_ZH, SOCIAL_IMAGE_ALT_ZH, SOCIAL_IMAGE_EN, SOCIAL_IMAGE_ALT_EN, catalogs
        self.assertTrue((ROOT/'img/og.png').is_file())
        self.assertTrue((ROOT/'img/og-en.png').is_file())
        home = catalogs()['home']
        for rel, lang, img, alt, locale, alt_locale in (
            ('index.html', 'zh', SOCIAL_IMAGE_ZH, SOCIAL_IMAGE_ALT_ZH, 'zh_CN', 'en_US'),
            ('en/index.html', 'en', SOCIAL_IMAGE_EN, SOCIAL_IMAGE_ALT_EN, 'en_US', 'zh_CN'),
        ):
            text = (ROOT/rel).read_text()
            title_escaped = html.escape(home[lang]['title'], quote=True)
            desc_escaped = html.escape(home[lang]['meta.desc'], quote=True)
            alt_escaped = html.escape(alt, quote=True)
            self.assertIn(f'<title>{title_escaped}</title>', text)
            self.assertIn(f'<meta name="description" content="{desc_escaped}">', text)
            self.assertIn(f'<meta property="og:title" content="{title_escaped}">', text)
            self.assertIn(f'<meta name="twitter:title" content="{title_escaped}">', text)
            self.assertIn(f'<meta property="og:description" content="{desc_escaped}">', text)
            self.assertIn(f'<meta name="twitter:description" content="{desc_escaped}">', text)
            self.assertIn(f'<meta property="og:locale" content="{locale}">', text)
            self.assertIn(f'<meta property="og:locale:alternate" content="{alt_locale}">', text)
            self.assertIn(f'<meta property="og:image" content="{img}">', text)
            self.assertIn(f'<meta name="twitter:image" content="{img}">', text)
            self.assertIn(f'<meta property="og:image:alt" content="{alt_escaped}">', text)
            self.assertIn(f'<meta name="twitter:image:alt" content="{alt_escaped}">', text)
        for p in (ROOT/'en').rglob('index.html'):
            self.assertNotIn('https://autoclip.tv/img/og.png', p.read_text(), str(p))

    def test_all_template_seo_pages_are_unique_indexed_and_paired(self):
        from xml.etree import ElementTree
        data = json.loads((ROOT/'data/templates-seo.json').read_text())
        catalog = json.loads((ROOT/'data/templates-catalog.json').read_text())
        builtins = [t for t in data['templates'] if t['source'] == 'builtin']
        catalog_seo = [t for t in data['templates'] if t['source'] == 'catalog']
        expected_total = len(data['templates'])
        self.assertGreaterEqual(len(catalog['templates']), 100)
        self.assertEqual(len(builtins), 5)
        self.assertEqual(len(catalog_seo), len(catalog['templates']))
        self.assertEqual({t['id'] for t in catalog_seo}, {t['id'] for t in catalog['templates']})
        urls = {x.text for x in ElementTree.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
        en_titles, zh_titles, en_descs = set(), set(), set()
        for tpl in data['templates']:
            tid = tpl['id']
            for lang in ('zh', 'en'):
                prefix = 'en/' if lang == 'en' else ''
                url = f'https://autoclip.tv/{prefix}templates/{tid}/'
                self.assertIn(url, urls)
                text = (ROOT / f'{prefix}templates/{tid}/index.html').read_text()
                self.assertIn(f'rel="canonical" href="{url}"', text)
                self.assertEqual(re.findall(r'hreflang="([^"]+)"', text), ['zh-CN', 'en', 'x-default'])
                self.assertIn(f'hreflang="x-default" href="https://autoclip.tv/en/templates/{tid}/"', text)
                self.assertNotIn('ONNX', text)
                title = re.search(r'<title>([^<]+)</title>', text)[1]
                desc = re.search(r'<meta name="description" content="([^"]+)"', text)[1]
                if lang == 'en':
                    en_titles.add(title)
                    en_descs.add(desc)
                else:
                    zh_titles.add(title)
                graph = json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)[1])['@graph']
                self.assertTrue(any(x['@type'] == 'FAQPage' and len(x['mainEntity']) >= 2 for x in graph))
                if tpl['source'] == 'catalog':
                    self.assertTrue(any(x['@type'] == 'VideoObject' for x in graph))
        self.assertEqual(len(en_titles), expected_total)
        self.assertEqual(len(zh_titles), expected_total)
        self.assertEqual(len(en_descs), expected_total)

    def test_spanish_lean_3_page_pilot_is_complete_and_strictly_bounded(self):
        from xml.etree import ElementTree
        from build_search_pages import ES_ROUTES
        es_pages = sorted(str(p.relative_to(ROOT)) for p in (ROOT/'es').rglob('index.html'))
        self.assertEqual(es_pages, ['es/alternatives/opusclip/index.html', 'es/guides/first-clips/index.html', 'es/index.html', 'es/use-cases/podcast/index.html'])
        urls = {x.text for x in ElementTree.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
        for path in ES_ROUTES:
            url = f'https://autoclip.tv/es/{path}'
            self.assertIn(url, urls)
            text = (ROOT / 'es' / path / 'index.html').read_text()
            self.assertRegex(text, r'<html lang="es"[^>]*data-static-language="es"')
            self.assertIn(f'rel="canonical" href="{url}"', text)
            self.assertIn('property="og:locale" content="es_ES"', text)
            self.assertEqual(re.findall(r'hreflang="([^"]+)"', text), ['zh-CN', 'en', 'es', 'x-default'])
            self.assertNotIn('https://autoclip.tv/img/og.png', text)
            self.assertNotIn('ONNX', text)


    def test_templates_index_has_no_literal_template_href_crawler_trap(self):
        for rel in ('templates/index.html', 'en/templates/index.html'):
            text = (ROOT / rel).read_text(encoding='utf-8')
            self.assertNotIn('href="./${', text, f'{rel} must not expose literal template interpolation in href')
            self.assertNotIn('href="${', text, f'{rel} must not expose literal template interpolation in href')
            fb_match = re.search(r'const FALLBACK_TEMPLATES = (\[.*?\]);', text, re.DOTALL)
            self.assertIsNotNone(fb_match, f'{rel} missing FALLBACK_TEMPLATES')
            fb_list = json.loads(fb_match.group(1))
            self.assertLessEqual(len(fb_list), 48, f'{rel} FALLBACK_TEMPLATES must stay capped at 48')
            self.assertEqual(len(fb_list), 48)
            self.assertIn('const PAGE_SIZE = 48;', text)
            self.assertIn('IntersectionObserver', text)

    def test_alternatives_and_guides_emit_software_application_and_faq_schema(self):
        entries = json.loads((ROOT / 'data/growth-content.json').read_text(encoding='utf-8'))
        live_ver = json.loads((ROOT / 'data/release.json').read_text(encoding='utf-8'))['version']
        for path, item in entries.items():
            if item['kind'] not in ('alternative', 'guide'):
                continue
            for lang in ('zh', 'en'):
                prefix = 'en/' if lang == 'en' else ''
                text = (ROOT / (prefix + path + 'index.html')).read_text(encoding='utf-8')
                graph = json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)[1])['@graph']
                types = {node['@type'] for node in graph}
                self.assertIn('Article', types, f'{prefix}{path} missing Article schema')
                self.assertIn('SoftwareApplication', types, f'{prefix}{path} missing SoftwareApplication schema')
                app = next(n for n in graph if n['@type'] == 'SoftwareApplication')
                self.assertEqual(app['softwareVersion'], live_ver)
                if item[lang].get('faq'):
                    self.assertIn('FAQPage', types, f'{prefix}{path} missing FAQPage schema')

    def test_templates_hub_emits_software_application_itemlist_and_faq_schema(self):
        live_ver = json.loads((ROOT / 'data/release.json').read_text(encoding='utf-8'))['version']
        for rel, prefix, in_lang in (
            ('templates/index.html', '', 'zh-CN'),
            ('en/templates/index.html', 'en/', 'en'),
        ):
            text = (ROOT / rel).read_text(encoding='utf-8')
            ld_match = re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)
            self.assertIsNotNone(ld_match, f'{rel} missing JSON-LD')
            graph = json.loads(ld_match.group(1))['@graph']
            app = next(x for x in graph if x['@type'] == 'SoftwareApplication')
            self.assertEqual(app['softwareVersion'], live_ver)
            self.assertEqual(app['offers']['price'], '0')
            expected_total = len(json.loads((ROOT / 'data/templates-seo.json').read_text(encoding='utf-8'))['templates'])
            item_list = next(x for x in graph if x['@type'] == 'ItemList')
            self.assertEqual(item_list['url'], f'https://autoclip.tv/{prefix}templates/')
            self.assertEqual(item_list['numberOfItems'], expected_total)
            self.assertEqual(len(item_list['itemListElement']), expected_total)
            self.assertTrue(all(el['url'].startswith(f'https://autoclip.tv/{prefix}templates/') for el in item_list['itemListElement']))
            faq = next(x for x in graph if x['@type'] == 'FAQPage')
            self.assertEqual(faq['inLanguage'], in_lang)
            self.assertEqual(faq['url'], f'https://autoclip.tv/{prefix}templates/#faq')
            self.assertEqual(len(faq['mainEntity']), 6)

    def test_curated_template_collection_hubs_emit_itemlist_and_are_indexed(self):
        from xml.etree import ElementTree
        urls = {x.text for x in ElementTree.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
        slugs = ('hormozi-captions', 'podcast-interview', 'gaming-streamer', 'screencast-tutorial')
        for slug in slugs:
            for lang, prefix, og_name in (('zh', '', 'og-templates-zh.png'), ('en', 'en/', 'og-templates-en.png')):
                url = f'https://autoclip.tv/{prefix}templates/{slug}/'
                self.assertIn(url, urls)
                text = (ROOT / f'{prefix}templates/{slug}/index.html').read_text(encoding='utf-8')
                self.assertIn(f'rel="canonical" href="{url}"', text)
                self.assertIn(og_name, text)
                self.assertIn('f-col-wall', text)
                graph = json.loads(re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)[1])['@graph']
                types = {x['@type'] for x in graph}
                self.assertTrue({'Article', 'SoftwareApplication', 'ItemList', 'FAQPage'}.issubset(types))
                item_list = next(x for x in graph if x['@type'] == 'ItemList')
                self.assertEqual(item_list['url'], url)
                self.assertEqual(item_list['numberOfItems'], 8)
                self.assertTrue(all(el['url'].startswith(f'https://autoclip.tv/{prefix}templates/') for el in item_list['itemListElement']))

    def test_sponsors_page_has_required_metrics_tiers_schema_and_sitemap(self):
        from xml.etree import ElementTree
        p = ROOT / 'sponsors/index.html'
        self.assertTrue(p.is_file())
        text = p.read_text(encoding='utf-8')
        self.assertIn('rel="canonical" href="https://autoclip.tv/sponsors/"', text)
        for token in (
            '24,400+', '3,100+', '14,600+', '62%+', '1,100+',
            'First-Run Onboarding Provider Slot',
            'In-App Featured Provider Card',
            'GitHub README (24.4k+ Stars)',
            'mailto:christine_zhouye@163.com?subject=AutoClip%20API%20Partnership%20%2F%20Sponsorship',
        ):
            self.assertIn(token, text)
        ld_match = re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>', text)
        self.assertIsNotNone(ld_match)
        graph = json.loads(ld_match.group(1))['@graph']
        types = {node['@type'] for node in graph}
        self.assertTrue({'WebPage', 'Organization', 'SoftwareApplication', 'FAQPage'}.issubset(types))
        urls = {x.text for x in ElementTree.parse(ROOT/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
        self.assertIn('https://autoclip.tv/sponsors/', urls)


if __name__=='__main__':unittest.main()
