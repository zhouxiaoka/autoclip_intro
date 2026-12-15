const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const script = read('assets/folio/folio.js');
const catalog = read('assets/folio/translations.js');

test('all static entry points keep local release data and load Folio before consent handling', () => {
  new vm.Script(script);
  for (const file of ['index.html', 'en/index.html', 'es/index.html']) {
    const html = read(file);
    let last = 0;
    for (const src of ['folio/translations.js', 'folio/folio.js', 'analytics-config.js', 'analytics.js']) {
      const next = html.indexOf('assets/'+src+'"></script>');
      assert.ok(next > last, file+' '+src);
      last = next;
    }
    assert.match(html, /data-folio-style[^>]*assets\/folio\/folio\.css/);
    assert.match(html, /https:\/\/docs\.autoclip\.tv\/(?:en|cn|es)\/introduction/);
    assert.ok(html.includes('blog/what-drives-views/sources/'));
  }
  assert.ok(!script.includes('autoclip.folio.preview.analytics.choice'));
  assert.ok(!script.includes('/releases/download/v'));
});

test('all 21 languages have menu names and a localized hero', () => {
  const locales = vm.runInNewContext(catalog + '\nfolioLanguages.map(([code,name])=>[code,name,folioStrings[code]?.["One video.<br>A whole <em>series.</em>"]])');
  assert.equal(new Set(locales.map(row=>row[0])).size, 21);
  for(const [code,name,heading] of locales) {
    assert.ok(name);
    if(!['zh','en','zh-TW'].includes(code)) assert.ok(heading, code);
  }
});

test('Folio movie references and CSS assets resolve in the published directory', () => {
  const files = [...script.matchAll(/["'](\/(?:assets|cases)\/[^'"\s]+\.mp4)["']/g)].map(m=>m[1]);
  assert.ok(files.includes('/assets/video/autoclip-promo-en-1080p.mp4'));
  assert.ok(files.filter(f=>f.startsWith('/cases/')).length >= 14);
  const css = read('assets/folio/folio.css');
  for (const [,file] of css.matchAll(/url\((media\/[^)]+)\)/g)) files.push('assets/folio/'+file);
  for (const f of files) assert.ok(fs.statSync(path.join(root,f)).size, f);
});
