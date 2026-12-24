const {test} = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8')
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8')
const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8')
const full = fs.readFileSync(path.join(root, 'llms-full.txt'), 'utf8')
const releaseDoc = JSON.parse(fs.readFileSync(path.join(root, 'data/release.json'), 'utf8'))
const releaseDay = releaseDoc.published_at.slice(0, 10)

const pages = [
  '/',
  '/en/',
  '/cases/',
  '/en/cases/',
  '/use-cases/podcast/',
  '/en/use-cases/podcast/',
  '/use-cases/course/',
  '/en/use-cases/course/',
  '/features/style-cloner/',
  '/en/features/style-cloner/',
  '/templates/',
  '/en/templates/',
  '/features/game-streams/',
  '/en/features/game-streams/',
  '/guides/publish/',
  '/features/publish/',
  '/en/features/publish/',
  '/features/auto-cover/',
  '/en/features/auto-cover/',
  '/llms.txt',
  '/llms-full.txt',
]

test('sitemap lists public pages with a current lastmod', () => {
  for (const page of pages) {
    assert.match(sitemap, new RegExp(`https://autoclip.tv${page === '/' ? '/' : page}`))
  }
  const synced = ['/', '/en/', '/guides/publish/', '/llms.txt', '/llms-full.txt']
  for (const page of synced) {
    const loc = `https://autoclip.tv${page === '/' ? '/' : page}`
    assert.match(sitemap, new RegExp(`<loc>${loc}</loc>\\s*<lastmod>${releaseDay}</lastmod>`))
  }
  assert.match(sitemap, /<loc>https:\/\/autoclip\.tv\/cases\/<\/loc>\s*<lastmod>2026-10-02<\/lastmod>/)
  assert.doesNotMatch(sitemap, /2026-09-22/)
})

test('robots points crawlers at the sitemap and llms files', () => {
  assert.match(robots, /Sitemap: https:\/\/autoclip\.tv\/sitemap\.xml/)
  assert.match(robots, /llms\.txt/)
  assert.match(robots, /llms-full\.txt/)
  assert.match(robots, /User-agent: OAI-SearchBot/)
  assert.match(robots, /User-agent: PerplexityBot/)
  assert.match(robots, /User-agent: Claude-SearchBot/)
})

test('GEO files describe the 1.5 desktop product, not the old Docker demo', () => {
  for (const text of [llms, full]) {
    assert.match(text, new RegExp(releaseDoc.version.replaceAll('.', '\\.')))
    assert.match(text, /MIT/)
    assert.match(text, /YouTube/)
    assert.match(text, /Bilibili|B 站/)
    assert.match(text, /Douyin|抖音/)
    assert.doesNotMatch(text, /申请内测/)
  }
  assert.match(llms, new RegExp(`Version ${releaseDoc.version} ships`))
  assert.match(llms, /official 1\.5\.0/)
  assert.match(full, new RegExp(`Current product \\(${releaseDoc.version}\\)`))
  assert.match(full, /Official AutoClip 1\.5\.0/)
  assert.match(full, /OpusClip/)
  assert.match(full, /not CLI-only and not Docker-only/i)
})

test('homepage is crawlable without JavaScript', () => {
  assert.match(html, /<p class="lede" data-i18n="hero.lede">[^<]*\S/)
  assert.match(html, /<summary data-i18n="faq.1.q">要花钱吗？<\/summary>/)
  assert.match(html, /<p data-i18n="faq.1.a">AutoClip 免费、MIT 开源/)
  assert.match(html, /<span class="a" data-i18n="cmp.1.a">软件免费/)
  assert.match(html, /rel="llms-txt"/)
  assert.match(html, /hreflang="en"/)
  const release = html.match(/var REL = '[^']*\/v([\d.]+)\//)
  assert.ok(release, 'download URL declares a version')
  assert.equal(release[1], releaseDoc.version)
  assert.match(html, new RegExp(`"softwareVersion": "${release[1]}"`))
  assert.match(html, new RegExp(`当前版本 ${release[1]}`))
  assert.match(html, new RegExp(`v${release[1]} for Windows`))
  assert.match(html, /https:\/\/github.com\/zhouxiaoka\/autoclip/)
  assert.match(html, /https:\/\/formulae\.brew\.sh\/cask\/autoclip/)
  assert.match(html, /"zhouxiaoka\/autoclip"/)
  assert.match(html, /<noscript>/)
})
