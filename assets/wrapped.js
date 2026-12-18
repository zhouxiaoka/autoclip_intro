/* AutoClip Creator Wrapped — Zero-Backend Codec & Interactive Landing Controller */
(function (global) {
  'use strict';

  const SAFE_ID_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/;
  const THEME_STORAGE_KEY = 'autoclip.wrapped.theme';

  // Curated realistic fallback sample when opened without a #v1... payload
  const SAMPLE_REPORT = Object.freeze({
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
    d: [
      0, 1, 2, 0, 1, 0, 3, 2, 0, 1, 0, 0, 2, 1, 3, 1, 0, 0,
      1, 2, 0, 3, 1, 0, 1, 4, 2, 1, 0, 2, 1, 0, 1, 2, 0, 1,
      0, 1, 2, 1, 0, 3, 1, 2, 0, 1, 2, 1, 0, 2, 3, 1, 0, 1,
      2, 0, 1, 1, 2, 0, 1, 0, 3, 2, 1, 0, 2, 1, 0, 1, 0, 2,
      1, 0, 2, 1, 0, 1, 2, 1, 0, 1, 0, 2, 1, 0, 0, 1, 1, 2,
    ],
    n: '',
  });

  const FALLBACK_TEMPLATES_MAP = Object.freeze({
    depth_billboard: {
      zh: '穿影巨幕',
      en: 'Depth Titan',
      category: 'general',
      poster_url: 'https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/depth_billboard-1.2.0.poster.webp',
    },
    magazine_issue: {
      zh: '封面特刊',
      en: 'Cover Issue',
      category: 'general',
      poster_url: 'https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/magazine_issue-1.1.0.poster.webp',
    },
    podcast_dark: {
      zh: '午夜电台',
      en: 'Midnight FM',
      category: 'podcast',
      poster_url: 'https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/podcast_dark-1.2.0.poster.webp',
    },
  });

  function base64UrlToBytes(str) {
    const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
    if (!clean || !/^[A-Za-z0-9+/=]+$/.test(clean)) {
      throw new Error('Invalid base64url payload');
    }
    const pad = clean.length % 4 === 0 ? '' : '='.repeat(4 - (clean.length % 4));
    const b64 = clean + pad;
    if (typeof Buffer !== 'undefined' && typeof atob !== 'function') {
      return new Uint8Array(Buffer.from(b64, 'base64'));
    }
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToBase64Url(bytes) {
    let b64;
    if (typeof Buffer !== 'undefined' && typeof btoa !== 'function') {
      b64 = Buffer.from(bytes).toString('base64');
    } else {
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      b64 = btoa(bin);
    }
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function decompressWithStream(bytes, format) {
    if (typeof DecompressionStream !== 'function' || typeof ReadableStream !== 'function' || typeof Response !== 'function') {
      throw new Error('DecompressionStream unavailable');
    }
    const input = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    });
    const stream = input.pipeThrough(new DecompressionStream(format));
    const buf = await new Response(stream).arrayBuffer();
    if (buf.byteLength > 32768) {
      throw new Error('Decoded payload exceeds safety limit');
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  }

  async function inflateBytes(bytes) {
    // 1. Try raw deflate (RFC 1951) first, then zlib-wrapped deflate (RFC 1950)
    const formats = ['deflate-raw', 'deflate'];
    for (const fmt of formats) {
      try {
        return await decompressWithStream(bytes, fmt);
      } catch {
        // try next format
      }
    }
    // 2. Graceful fallback if payload was plain UTF-8 JSON bytes
    if (bytes.length > 1 && bytes[0] === 0x7b) {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    throw new Error('Failed to inflate wrapped payload');
  }

  function sanitizeReport(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('Report must be an object');
    }
    const clampInt = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, Math.round(n)));
    };
    const clampFloat = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.round(Math.max(min, Math.min(max, n)) * 10) / 10;
    };

    const y = clampInt(raw.y, 2024, 2100, 2026);
    const c = clampInt(raw.c, 0, 100000, 0);
    const p = clampInt(raw.p, 0, 100000, 0);
    const h = clampFloat(raw.h, 0, 100000, 0);
    const s = clampInt(raw.s, 0, 366, 0);
    const pk = clampInt(raw.pk, 0, 23, 21);

    const rawDays = Array.isArray(raw.d) ? raw.d : [];
    const d = new Array(90).fill(0);
    const offset = Math.max(0, 90 - rawDays.length);
    for (let i = 0; i < Math.min(90, rawDays.length); i++) {
      d[offset + i] = clampInt(rawDays[i], 0, 999, 0);
    }
    const computedActive = d.filter(x => x > 0).length;
    const a = raw.a !== undefined ? clampInt(raw.a, 0, 90, computedActive) : computedActive;

    const rawT = Array.isArray(raw.t) ? raw.t : [];
    const t = [];
    for (const item of rawT) {
      const id = String(item || '').trim();
      if (SAFE_ID_RE.test(id) && !t.includes(id)) t.push(id);
      if (t.length >= 3) break;
    }
    if (t.length === 0) {
      t.push('depth_billboard', 'magazine_issue', 'podcast_dark');
    }

    const m = typeof raw.m === 'string' && /^[a-z0-9_-]{1,32}$/i.test(raw.m) ? raw.m : '';
    const n = typeof raw.n === 'string' ? raw.n.replace(/[\r\n\t<>]/g, '').trim().slice(0, 32) : '';

    return { v: 1, y, c, p, h, s, a, pk, m, t, d, n };
  }

  async function decodeHashPayload(hashOrToken) {
    const raw = String(hashOrToken || '').trim().replace(/^#/, '');
    if (!raw) return null;
    const match = raw.match(/^v1\.([A-Za-z0-9_-]{8,8192})$/);
    if (!match) return null;
    const bytes = base64UrlToBytes(match[1]);
    const text = await inflateBytes(bytes);
    const parsed = JSON.parse(text);
    return sanitizeReport(parsed);
  }

  async function encodeHashPayload(report, format = 'deflate-raw') {
    const clean = sanitizeReport(report);
    const jsonBytes = new TextEncoder().encode(JSON.stringify(clean));
    if (typeof CompressionStream !== 'function' || typeof ReadableStream !== 'function' || typeof Response !== 'function') {
      return '#v1.' + bytesToBase64Url(jsonBytes);
    }
    const input = new ReadableStream({
      start(controller) {
        controller.enqueue(jsonBytes);
        controller.close();
      },
    });
    const stream = input.pipeThrough(new CompressionStream(format));
    const buf = await new Response(stream).arrayBuffer();
    return '#v1.' + bytesToBase64Url(new Uint8Array(buf));
  }

  function milestoneLabel(code, clips, lang) {
    const isEn = lang === 'en';
    const match = String(code || '').match(/^clips_(\d+)$/i);
    if (match) {
      const n = Number(match[1]);
      return isEn ? `${n}+ clips milestone` : `${n}+ 成片达成`;
    }
    if (clips >= 100) return isEn ? '100+ clips milestone' : '100+ 成片达成';
    if (clips >= 50) return isEn ? '50+ clips milestone' : '50+ 成片达成';
    if (clips >= 20) return isEn ? '20+ clips milestone' : '20+ 成片达成';
    if (clips >= 5) return isEn ? '5+ clips milestone' : '5+ 成片达成';
    return isEn ? 'Creator milestone' : '本地创作记录';
  }

  function peakHourLabel(hour, lang) {
    const isEn = lang === 'en';
    if (hour >= 22 || hour < 5) return isEn ? 'Late-night focus' : '深夜专注型';
    if (hour >= 5 && hour < 11) return isEn ? 'Morning sprint' : '清晨高效型';
    if (hour >= 11 && hour < 17) return isEn ? 'Afternoon studio' : '午后节奏型';
    return isEn ? 'Evening creator' : '晚间黄金型';
  }

  function dnaTasteHeading(resolvedTemplates, lang) {
    const isEn = lang === 'en';
    const cats = new Set(resolvedTemplates.map(t => t.category || 'general'));
    if (cats.has('gaming')) {
      return isEn ? 'High-energy · Gaming & Stream' : '高能节奏 · 直播切片';
    }
    if (cats.has('podcast') || cats.has('interview')) {
      return isEn ? 'Restrained Editorial · Interview Focus' : '克制杂志 · 访谈纪实';
    }
    if (cats.has('knowledge')) {
      return isEn ? 'Structured Clarity · Knowledge Clips' : '清晰结构 · 干货拆解';
    }
    return isEn ? 'Quiet Editorial · Creator Craft' : '克制杂志 · 叙事视觉';
  }

  function heatmapLevel(val, maxVal) {
    if (!val || val <= 0) return 0;
    if (maxVal <= 1) return 4;
    const ratio = val / maxVal;
    if (ratio >= 0.78) return 4;
    if (ratio >= 0.50) return 3;
    if (ratio >= 0.25) return 2;
    return 1;
  }

  function estimateAnnualSavedHours(videosPerWeek, avgMinutes) {
    const v = Math.max(1, Math.min(30, Number(videosPerWeek) || 3));
    const m = Math.max(10, Math.min(240, Number(avgMinutes) || 60));
    // Manual rough-cut + captioning + framing averages ~1.35x source duration; local automation saves ~82%
    const hoursPerVideo = (m / 60) * 1.35 * 0.82;
    return Math.round(v * 52 * hoursPerVideo);
  }

  // Future Cloudflare Worker short-link resolution hook (inactive until configured)
  async function resolveShortCodeIfConfigured() {
    const apiBase = global.AUTOCLIP_WRAPPED_SHORT_API || '';
    const match = global.location && global.location.pathname.match(/\/w\/([A-Za-z0-9_-]{4,24})\/?$/);
    if (!apiBase || !match) return null;
    try {
      const resp = await fetch(`${apiBase.replace(/\/$/, '')}/${match[1]}`, {
        headers: { Accept: 'application/json' },
        credentials: 'omit',
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      return sanitizeReport(data);
    } catch {
      return null;
    }
  }

  function bootPage() {
    if (typeof document === 'undefined') return;
    const card = document.getElementById('wrappedCard');
    if (!card) return;

    const lang = document.documentElement.dataset.staticLanguage === 'en' ? 'en' : 'zh';
    const isEn = lang === 'en';
    const rootRel = isEn ? '../../' : '../';
    const tplPrefix = isEn ? '../templates/' : '../templates/';

    // 1. Theme switching (Warm Porcelain vs Obsidian Titanium)
    const themeButtons = document.querySelectorAll('[data-set-theme]');
    function applyTheme(theme) {
      const normalized = theme === 'obsidian' ? 'obsidian' : 'porcelain';
      card.dataset.wrappedTheme = normalized;
      themeButtons.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.setTheme === normalized));
      });
      try { localStorage.setItem(THEME_STORAGE_KEY, normalized); } catch {}
    }
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'obsidian' || saved === 'porcelain') applyTheme(saved);
    } catch {}
    themeButtons.forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.setTheme));
    });

    // 2. 3-second Time-Saved Interactive Calculator
    const videosInput = document.getElementById('calcVideos');
    const minsInput = document.getElementById('calcMins');
    const videosVal = document.getElementById('calcVideosVal');
    const minsVal = document.getElementById('calcMinsVal');
    const savedHoursEl = document.getElementById('calcSavedHours');
    const savedDaysEl = document.getElementById('calcSavedDays');

    function updateCalculator() {
      const v = Number(videosInput?.value || 3);
      const m = Number(minsInput?.value || 60);
      const hrs = estimateAnnualSavedHours(v, m);
      const days = Math.max(1, Math.round(hrs / 8));
      if (videosVal) videosVal.textContent = isEn ? `${v} / wk` : `${v} 条 / 周`;
      if (minsVal) minsVal.textContent = isEn ? `${m} min` : `${m} 分钟`;
      if (savedHoursEl) savedHoursEl.textContent = String(hrs);
      if (savedDaysEl) {
        savedDaysEl.textContent = isEn
          ? `Roughly ${days} full workdays saved every year · zero cloud uploads or monthly subscriptions`
          : `约等于每年多出 ${days} 个完整工作日 · 全程本地运行，零云端上传与订阅费`;
      }
    }
    videosInput?.addEventListener('input', updateCalculator);
    minsInput?.addEventListener('input', updateCalculator);
    updateCalculator();

    // 3. OS-aware Download Button wired to data/release.json
    const dlBtn = document.getElementById('wrappedDownloadBtn');
    const osText = document.getElementById('wrappedOsText');
    const altOsLink = document.getElementById('wrappedAltOsLink');
    const ua = navigator.userAgent || '';
    const isWin = /Windows/i.test(ua);

    fetch(rootRel + 'data/release.json')
      .then(r => (r.ok ? r.json() : null))
      .then(rel => {
        if (!rel || !rel.assets) return;
        const mac = rel.assets.mac;
        const win = rel.assets.win;
        const primary = isWin && win ? win : mac;
        const secondary = isWin && mac ? mac : win;
        if (dlBtn && primary?.url) {
          dlBtn.href = primary.url;
        }
        if (osText && rel.version) {
          const osLabel = isWin ? 'Windows x64' : 'macOS Apple Silicon';
          osText.textContent = isEn
            ? `AutoClip v${rel.version} · ${osLabel} · MIT free`
            : `AutoClip v${rel.version} · ${osLabel} · 免费开源`;
        }
        if (altOsLink && secondary?.url) {
          altOsLink.href = secondary.url;
          altOsLink.textContent = isWin
            ? (isEn ? 'macOS Apple Silicon (.dmg)' : '切换到 macOS Apple Silicon')
            : (isEn ? 'Windows x64 (.exe)' : '切换到 Windows x64');
        }
      })
      .catch(() => {});

    // 4. Copy share link utility
    const copyBtn = document.getElementById('wrappedCopyLink');
    copyBtn?.addEventListener('click', () => {
      const url = location.href;
      navigator.clipboard?.writeText(url).then(() => {
        const idle = copyBtn.dataset.idle || copyBtn.textContent;
        copyBtn.textContent = copyBtn.dataset.ok || (isEn ? 'Copied' : '已复制');
        setTimeout(() => { copyBtn.textContent = idle; }, 1600);
      }).catch(() => {});
    });

    // 5. Render Report Data + Catalog Top-3 Clickable Posters
    function renderReport(report, isSample, catalogById) {
      const samplePill = document.getElementById('wrappedSamplePill');
      if (samplePill) samplePill.hidden = !isSample;

      const avatar = document.getElementById('wAvatar');
      if (avatar) {
        const cleanName = report.n.replace(/^@/, '');
        avatar.textContent = cleanName ? cleanName.slice(0, 1).toUpperCase() : 'A';
      }

      const titleEl = document.getElementById('wCardTitle');
      if (titleEl) {
        titleEl.textContent = isEn ? `${report.y} Creator Wrapped` : `${report.y} 创作战报`;
      }

      const handleEl = document.getElementById('wHandle');
      if (handleEl) {
        handleEl.textContent = report.n ? (report.n.startsWith('@') ? report.n : '@' + report.n) : '';
      }

      const milestoneEl = document.getElementById('wMilestone');
      if (milestoneEl) {
        milestoneEl.textContent = milestoneLabel(report.m, report.c, lang);
      }

      const clipsEl = document.getElementById('wClipsNum');
      if (clipsEl) clipsEl.textContent = String(report.c);
      const projectsEl = document.getElementById('wProjectsSub');
      if (projectsEl) {
        projectsEl.textContent = isEn
          ? `Distilled from ${report.p} long videos`
          : `来自 ${report.p} 段长视频的精选提炼`;
      }

      const hoursEl = document.getElementById('wHoursNum');
      if (hoursEl) hoursEl.textContent = String(report.h);

      const streakEl = document.getElementById('wStreakNum');
      if (streakEl) streakEl.textContent = String(report.s);

      const peakEl = document.getElementById('wPeakNum');
      if (peakEl) peakEl.textContent = `${String(report.pk).padStart(2, '0')}:00`;
      const peakSub = document.getElementById('wPeakSub');
      if (peakSub) peakSub.textContent = peakHourLabel(report.pk, lang);

      // Resolve Top-3 Visual Style DNA
      const resolved = report.t.map(id => {
        const found = catalogById[id] || FALLBACK_TEMPLATES_MAP[id];
        if (found) {
          return {
            id,
            name: found.name ? (found.name[lang] || found.name.en || id) : (found[lang] || id),
            category: found.category || 'general',
            poster_url: found.poster_url || '',
          };
        }
        return {
          id,
          name: id.replace(/_/g, ' '),
          category: 'general',
          poster_url: `https://github.com/zhouxiaoka/autoclip/releases/download/templates-catalog/${id}-1.0.0.poster.webp`,
        };
      });

      const dnaHeadingEl = document.getElementById('wDnaHeading');
      if (dnaHeadingEl) dnaHeadingEl.textContent = dnaTasteHeading(resolved, lang);

      const dnaNamesEl = document.getElementById('wDnaNames');
      if (dnaNamesEl) dnaNamesEl.textContent = resolved.map(x => x.name).join(' · ');

      const thumbsEl = document.getElementById('wDnaThumbs');
      if (thumbsEl) {
        thumbsEl.textContent = '';
        for (const item of resolved) {
          const a = document.createElement('a');
          a.className = 'w-dna-thumb';
          a.href = `${tplPrefix}${item.id}/?ref=wrapped`;
          a.title = isEn ? `Try ${item.name} (${item.id})` : `查看同款「${item.name}」`;
          a.setAttribute('aria-label', a.title);

          const img = document.createElement('img');
          img.src = item.poster_url ? `${item.poster_url}?v=102` : '';
          img.alt = item.name;
          img.loading = 'eager';

          const lbl = document.createElement('span');
          lbl.className = 'w-dna-thumb-label';
          lbl.textContent = item.name;

          a.append(img, lbl);
          thumbsEl.append(a);
        }
      }

      // 90-day cadence heatmap
      const activeEl = document.getElementById('wActiveDays');
      if (activeEl) {
        activeEl.textContent = isEn ? `${report.a} active days` : `活跃 ${report.a} 天`;
      }
      const gridEl = document.getElementById('wHeatmapGrid');
      if (gridEl) {
        gridEl.textContent = '';
        const maxVal = Math.max(1, ...report.d);
        for (let i = 0; i < report.d.length; i++) {
          const val = report.d[i];
          const cell = document.createElement('span');
          cell.className = 'w-hm-cell';
          cell.dataset.lv = String(heatmapLevel(val, maxVal));
          cell.title = isEn
            ? `Day ${i + 1}: ${val} clip${val === 1 ? '' : 's'}`
            : `第 ${i + 1} 天：产出 ${val} 条成片`;
          gridEl.append(cell);
        }
      }
    }

    async function loadAndRender() {
      let catalogById = {};
      try {
        const res = await fetch(rootRel + 'data/templates-catalog.json');
        if (res.ok) {
          const doc = await res.json();
          for (const item of doc.templates || []) {
            catalogById[item.id] = item;
          }
        }
      } catch {
        // fallback map covers core styles cleanly
      }

      let decoded = null;
      try {
        const params = new URLSearchParams(location.search);
        const token = location.hash || params.get('p') || '';
        if (token) decoded = await decodeHashPayload(token);
      } catch {
        decoded = null;
      }

      if (!decoded) {
        decoded = await resolveShortCodeIfConfigured();
      }

      const isSample = !decoded;
      renderReport(decoded || SAMPLE_REPORT, isSample, catalogById);
    }

    window.addEventListener('hashchange', loadAndRender);
    loadAndRender();
  }

  const api = Object.freeze({
    SAMPLE_REPORT,
    base64UrlToBytes,
    bytesToBase64Url,
    decodeHashPayload,
    encodeHashPayload,
    sanitizeReport,
    estimateAnnualSavedHours,
    milestoneLabel,
    peakHourLabel,
    heatmapLevel,
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.AutoClipWrapped = api;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootPage);
    } else {
      bootPage();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
