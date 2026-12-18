const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const root = path.resolve(__dirname, '..');
const wrapped = require(path.join(root, 'assets/wrapped.js'));

const samplePayload = {
  v: 1,
  y: 2026,
  c: 42,
  p: 19,
  h: 38.5,
  s: 14,
  a: 54,
  pk: 22,
  m: 'clips_40',
  t: ['depth_billboard', 'magazine_issue', 'podcast_dark'],
  d: Array.from({ length: 90 }, (_, i) => i % 5),
  n: 'zhouxiaoka',
};

test('wrapped codec decodes both deflate-raw and zlib deflate base64url payloads', async () => {
  const jsonBuf = Buffer.from(JSON.stringify(samplePayload), 'utf8');

  // 1. Raw deflate (RFC 1951)
  const rawDeflated = zlib.deflateRawSync(jsonBuf);
  const rawToken = '#v1.' + wrapped.bytesToBase64Url(rawDeflated);
  const decodedRaw = await wrapped.decodeHashPayload(rawToken);
  assert.deepEqual(decodedRaw, samplePayload);

  // 2. Zlib-wrapped deflate (RFC 1950)
  const zlibDeflated = zlib.deflateSync(jsonBuf);
  const zlibToken = '#v1.' + wrapped.bytesToBase64Url(zlibDeflated);
  const decodedZlib = await wrapped.decodeHashPayload(zlibToken);
  assert.deepEqual(decodedZlib, samplePayload);

  // 3. Round-trip via built-in encodeHashPayload
  const encoded = await wrapped.encodeHashPayload(samplePayload, 'deflate-raw');
  assert.match(encoded, /^#v1\.[A-Za-z0-9_-]+$/);
  const roundTripped = await wrapped.decodeHashPayload(encoded);
  assert.deepEqual(roundTripped, samplePayload);
});

test('wrapped codec sanitizes malicious template IDs, handles, and out-of-range numbers', () => {
  const clean = wrapped.sanitizeReport({
    v: 1,
    y: 9999,
    c: -10,
    p: 'abc',
    h: 12.3456,
    s: 999,
    a: 120,
    pk: 29,
    m: 'bad<script>',
    t: ['../etc/passwd', 'depth_billboard', 'podcast_dark', 'invalid id', 'magazine_issue', 'extra_fourth'],
    d: [1, -5, 3],
    n: '  <script>alert(1)</script>creator  ',
  });
  assert.equal(clean.y, 2100);
  assert.equal(clean.c, 0);
  assert.equal(clean.p, 0);
  assert.equal(clean.h, 12.3);
  assert.equal(clean.s, 366);
  assert.equal(clean.a, 90);
  assert.equal(clean.pk, 23);
  assert.equal(clean.m, '');
  assert.deepEqual(clean.t, ['depth_billboard', 'podcast_dark', 'magazine_issue']);
  assert.equal(clean.d.length, 90);
  assert.equal(clean.d[87], 1);
  assert.equal(clean.d[88], 0);
  assert.equal(clean.d[89], 3);
  assert.equal(clean.n.includes('<'), false);
  assert.equal(clean.n.includes('>'), false);
});

test('wrapped codec rejects corrupt payloads gracefully', async () => {
  assert.equal(await wrapped.decodeHashPayload(''), null);
  assert.equal(await wrapped.decodeHashPayload('#invalid'), null);
  await assert.rejects(() => wrapped.decodeHashPayload('#v1.not_valid_deflate_bytes_123456'));
});

test('annual time-saved calculator scales monotonically with weekly videos and duration', () => {
  const base = wrapped.estimateAnnualSavedHours(3, 60);
  const moreVideos = wrapped.estimateAnnualSavedHours(6, 60);
  const longerVideos = wrapped.estimateAnnualSavedHours(3, 120);
  assert.ok(base > 100 && base < 300);
  assert.ok(moreVideos > base && Math.abs(moreVideos - base * 2) <= 1);
  assert.equal(longerVideos, moreVideos);
});

test('bilingual wrapped pages exist, pair hreflang, include theme toggle and calculator', () => {
  for (const [rel, lang, canonical] of [
    ['wrapped/index.html', 'zh-CN', 'https://autoclip.tv/wrapped/'],
    ['en/wrapped/index.html', 'en', 'https://autoclip.tv/en/wrapped/'],
  ]) {
    const html = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.match(html, new RegExp(`<html lang="${lang}"`));
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), rel);
    assert.ok(html.includes('hreflang="zh-CN" href="https://autoclip.tv/wrapped/"'), rel);
    assert.ok(html.includes('hreflang="en" href="https://autoclip.tv/en/wrapped/"'), rel);
    assert.ok(html.includes('data-set-theme="porcelain"'), rel);
    assert.ok(html.includes('data-set-theme="obsidian"'), rel);
    assert.ok(html.includes('id="calcVideos"'), rel);
    assert.ok(html.includes('id="calcMins"'), rel);
    assert.ok(html.includes('href="autoclip://wrapped"'), rel);
    assert.ok(html.includes('data-share-channel="download"'), rel);
    assert.ok(html.includes('data-share-channel="deep_link"'), rel);
  }
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('https://autoclip.tv/wrapped/'));
  assert.ok(sitemap.includes('https://autoclip.tv/en/wrapped/'));
});

test('template detail pages include hidden ?ref= straight-through banner without altering default state', () => {
  for (const rel of [
    'templates/depth_billboard/index.html',
    'en/templates/depth_billboard/index.html',
    'templates/editorial/index.html',
    'en/templates/editorial/index.html',
  ]) {
    const html = fs.readFileSync(path.join(root, rel), 'utf8');
    const tid = path.basename(path.dirname(rel));
    assert.ok(html.includes('<aside class="f-ref-banner" id="tplRefBanner" hidden'), rel);
    assert.ok(html.includes(`href="autoclip://style/${tid}"`), rel);
    assert.ok(html.includes('data-share-channel="deep_link"'), rel);
    assert.ok(html.includes('data-share-channel="download"'), rel);
    assert.ok(html.includes("ref !== 'clip_card' && ref !== 'wrapped'"), rel);
  }
});
