/* Explicit language choices use the matching static page. Automatic detection never redirects crawlers. */
(() => {
  'use strict';
  const root = new URL('../', document.currentScript.src);
  const routes = new Set(['', 'cases/', 'use-cases/podcast/', 'use-cases/course/', 'features/publish/', 'features/auto-cover/', 'features/style-cloner/', 'templates/', 'features/game-streams/', 'alternatives/opusclip/', 'guides/first-clips/', 'guides/podcast-to-shorts/', 'guides/local-vs-cloud/', 'guides/twitch-vod-to-shorts/', 'cases/jensen-dwarkesh/', 'cases/tim-luoyonghao/', 'cases/autoclip-first-run/', 'blog/', 'blog/what-drives-views/', 'blog/what-drives-views/sources/']);
  const esRoutes = new Set(['', 'guides/first-clips/', 'use-cases/podcast/']);
  const isPaired = page => routes.has(page) || /^templates\/[a-z0-9_-]+\/$/.test(page);
  function path(url) {
    if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return null;
    return url.pathname.slice(root.pathname.length).replace(/^(?:en|es)\//, '').replace(/index\.html$/, '');
  }
  function localized(url, language) {
    const page = path(url);
    if (page === null) return url;
    if (language === 'es' && esRoutes.has(page)) {
      url.pathname = root.pathname + 'es/' + page;
      url.searchParams.delete('lang');
      return url;
    }
    if (isPaired(page)) {
      if (!['zh', 'en'].includes(language)) return url;
      url.pathname = root.pathname + (language === 'en' ? 'en/' : '') + page;
      url.searchParams.delete('lang');
      return url;
    }
    /* Unpaired pages such as guides/publish/ have no /en/ tree. Stay on the
       default path and pass ?lang= so the page's in-page catalog can switch. */
    url.pathname = root.pathname + page;
    if (language === 'zh') url.searchParams.delete('lang');
    else if (language) url.searchParams.set('lang', language);
    return url;
  }
  window.AutoClipLocale = Object.freeze({localized, html(markup) {
    const language = document.documentElement.dataset.staticLanguage || 'zh';
    const source = new URL(document.documentElement.dataset.sourcePath || '', root);
    const fragment = document.createElement('template'); fragment.innerHTML = markup;
    fragment.content.querySelectorAll('a[href]').forEach(a => { a.href = localized(new URL(a.getAttribute('href'),source),language).href; });
    return fragment.innerHTML;
  }});
  const current = new URL(location.href);
  const requested = current.searchParams.get('lang');
  if (['zh', 'en', 'es'].includes(requested)) {
    const target = localized(new URL(current), requested);
    if (target.pathname !== current.pathname) { location.replace(target.href); return; }
  }
  document.addEventListener('DOMContentLoaded', () => {
    const selector = document.getElementById('language');
    selector?.addEventListener('change', event => {
      if (!['zh', 'en', 'es'].includes(event.target.value)) return;
      const target = localized(new URL(location.href), event.target.value);
      if (target.pathname === location.pathname) return;
      event.stopImmediatePropagation();
      try { localStorage.setItem('autoclip.lang', event.target.value); } catch {}
      location.assign(target.href);
    }, true);
  });
})();
