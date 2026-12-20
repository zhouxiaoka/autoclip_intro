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
    for (const src of ['folio/translations.js?v=20261219-film32', 'folio/folio.js?v=20261219-rotate', 'analytics-config.js', 'analytics.js']) {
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
  const files = [...script.matchAll(/["'](\/(?:assets|cases)\/[^'"\s]+\.mp4)(?:\?[^'"\s]*)?["']/g)].map(m=>m[1]);
  assert.ok(files.includes('/assets/video/autoclip-promo-en-1080p.mp4'));
  assert.ok(files.filter(f=>f.startsWith('/cases/')).length >= 14);
  const css = read('assets/folio/folio.css');
  for (const [,file] of css.matchAll(/url\((media\/[^)]+)\)/g)) files.push('assets/folio/'+file);
  for (const f of files) assert.ok(fs.statSync(path.join(root,f)).size, f);
});

test('the four featured stories have posters and videos, including both source excerpts', () => {
  const media = path.join(root, 'assets/folio/media');
  for (const name of ['lauren', 'elon', 'yeoh', 'marques']) {
    const pair = ['lauren', 'elon'].includes(name);
    const assets = pair ? ['.mp4', '-src.mp4', '-start.jpg', '-src-start.jpg'] : ['.mp4', '.jpg', '-b.jpg'];
    for (const suffix of assets) {
      const file = path.join(media, name+suffix);
      assert.ok(fs.statSync(file).size > 1000, file);
    }
  }
  assert.ok(fs.existsSync(path.join(media, 'lauren-en.jpg')));
  assert.match(script, /preload="none" src="\/assets\/folio\/media\/lauren-src\.mp4/);
});

test('portrait phones get the 24-second cut, with the 32-second master as the static default', () => {
  assert.match(script, /data-film-duration.*launchDuration\(\)/);
  assert.match(script, /small.*textContent=cut\.duration/);
  assert.match(script, /action==='#film'.*launchDuration\(\)/);
  assert.match(script, /portraitFilm=.*00:24/);
  assert.match(script, /masterFilm=.*00:32/);
  assert.ok(!script.includes('00:30') && !catalog.includes('00:30'));
  assert.ok(!script.includes('00:52') && !catalog.includes('00:52'));
  assert.match(script, /data-film.*tourPoster.*poster\.webp.*poster\.jpg/);
  assert.match(script, /launchfilm.*<video playsinline controls preload="metadata"/);
  const media = 'assets/video/autoclip-promo-en-';
  for (const suffix of ['vertical.mp4', 'vertical.jpg']) {
    const file = media+suffix;
    assert.ok(script.includes(file+'?v=launch-24'));
    assert.ok(fs.statSync(path.join(root,file)).size > 1000);
  }
  assert.match(read('assets/folio/folio.css'), /\.portraitFilm video\{aspect-ratio:9\/16/);
  assert.ok(fs.statSync(path.join(root,media+'poster.webp')).size > 1000);
  assert.ok(fs.statSync(path.join(root,media+'1080p.mp4')).size <= 18000000);
  for (const file of ['index.html', 'en/index.html', 'es/index.html']) {
    const html = read(file);
    for (const suffix of ['1080p.mp4', '1080p.webm', 'poster.jpg']) {
      const url = media+suffix+'?v=launch-32';
      assert.ok(html.includes(url), file+' '+url);
      if (!suffix.endsWith('webm')) assert.ok(script.includes(url));
    }
    assert.match(html, /data-i18n="film.eyebrow">32/);
    assert.match(html, /data-i18n="film.fallback">[^<]*32/);
    assert.doesNotMatch(html, /film\.(?:eyebrow|fallback)['"]:['"][^'"]*(?:30|52|三十)/);
  }
});

test('rotating the launch film follows matching chapters in both edits', () => {
  const start = script.indexOf('function launchPosition(');
  const end = script.indexOf('function showLaunchFilm(', start);
  const position = vm.runInNewContext(script.slice(start,end)+';launchPosition');
  for (const [portrait,master] of [[0,9],[1.25,10.5625],[2,0],[5,4],[8.5,11.5],
      [13,16],[17.5,20.5],[19,25],[22,28],[23,30],[24,32]]) {
    assert.equal(position(master,true),portrait);
    assert.equal(position(portrait,false),master);
  }
  // Only the master includes the style cloner.
  assert.equal(position(22,true),19);
  assert.equal(position(24.9,true),19);
});
