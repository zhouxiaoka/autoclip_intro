const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('legacy gameplay use-case paths redirect cleanly to localized game-streams pages', () => {
  const zh = fs.readFileSync(path.join(root, 'use-cases/gameplay/index.html'), 'utf8');
  const en = fs.readFileSync(path.join(root, 'en/use-cases/gameplay/index.html'), 'utf8');

  assert.match(zh, /<meta name="robots" content="noindex">/);
  assert.match(zh, /rel="canonical" href="https:\/\/autoclip\.tv\/features\/game-streams\/"/);
  assert.match(zh, /url=\.\.\/\.\.\/features\/game-streams\//);

  assert.doesNotMatch(en, /noindex/i);
  assert.match(en, /rel="canonical" href="https:\/\/autoclip\.tv\/en\/features\/game-streams\/"/);
  assert.match(en, /url=\.\.\/\.\.\/features\/game-streams\//);
  assert.equal(fs.existsSync(path.join(root, 'use-cases/gameplay/content.js')), false);
  assert.equal(fs.existsSync(path.join(root, 'use-cases/gameplay/assets')), false);
});
