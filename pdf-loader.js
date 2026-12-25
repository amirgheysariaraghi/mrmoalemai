/* ═══════════════════════════════════════════════════════════
   Auto PDF Loader — لیست پویا از پوشه‌های PDFs در گیت‌هاب
   ═══════════════════════════════════════════════════════════ */

const GITHUB = {
  owner: 'amirgheysariaraghi',
  repo: 'mrmoalemai',
  branch: 'main'
};

// نام پودمان‌ها (اختیاری). اگر خالی بماند، «پودمان N» نمایش داده می‌شود.
const MODULE_NAMES = {
  'honar-10': {
    1: 'پودمان اول — آشنایی با هوش مصنوعی و تاریخچه',
    2: 'پودمان دوم — مدل‌سازی هوش مصنوعی',
    3: 'پودمان سوم',
    4: 'پودمان چهارم',
    5: 'پودمان پنجم'
  },
  'honar-11': {
    1: 'پودمان اول',
    2: 'پودمان دوم — روتین تولید محتوا با کانوا',
    3: 'پودمان سوم',
    4: 'پودمان چهارم',
    5: 'پودمان پنجم'
  },
  'honar-12': {
    1: 'پودمان اول',
    2: 'پودمان دوم — وردپرس و تجارت الکترونیک',
    3: 'پودمان سوم',
    4: 'پودمان چهارم',
    5: 'پودمان پنجم'
  }
};

// ── استخراج پودمان و جلسه از نام فایل ──
function parseFilename(name, grade) {
  const esc = grade.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // الگوی اصلی: honar-10-p2-j3.pdf
  let m = name.match(new RegExp(`^${esc}-p(\\d+)-j(\\d+)\\.pdf$`, 'i'));
  if (m) return { module: +m[1], session: +m[2] };

  // الگوی بدون پودمان: honar-10-j3.pdf → پودمان ۱
  m = name.match(new RegExp(`^${esc}-j(\\d+)\\.pdf$`, 'i'));
  if (m) return { module: 1, session: +m[1] };

  // الگوی قدیمی: honar-10-1.pdf
  m = name.match(new RegExp(`^${esc}-(\\d+)\\.pdf$`, 'i'));
  if (m) return { module: 1, session: +m[1] };

  // فایل‌های نامرتب: اسم را نشان بده، آخرین جلسه
  return { module: 1, session: 999, rawName: name };
}

// ── واکشی لیست از GitHub API (با کش ۱ ساعته در sessionStorage) ──
async function fetchPdfList(grade) {
  const cacheKey = `pdfs:${grade}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Date.now() - parsed.ts < 60 * 60 * 1000) return parsed.files;
    } catch (_) {}
  }

  const url = `https://api.github.com/repos/${GITHUB.owner}/${GITHUB.repo}/contents/pdfs/${grade}?ref=${GITHUB.branch}`;
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error('GitHub API: ' + res.status);

  const items = await res.json();
  const files = items
    .filter((i) => i.type === 'file' && /\.pdf$/i.test(i.name))
    .map((i) => {
      const p = parseFilename(i.name, grade);
      return { ...p, url: i.download_url || `pdfs/${grade}/${i.name}`, name: i.name };
    });

  sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), files }));
  return files;
}

// ── رندر HTML گروه‌بندی‌شده بر اساس پودمان ──
function renderPdfList(container, files, grade) {
  const names = MODULE_NAMES[grade] || {};
  const groups = {};
  files.forEach((f) => {
    (groups[f.module] = groups[f.module] || []).push(f);
  });

  const modules = Object.keys(groups).sort((a, b) => a - b);

  if (!modules.length) {
    container.innerHTML =
      '<div class="state-empty">هنوز جزوه‌ای برای این پایه آپلود نشده است.</div>';
    return;
  }

  let html = '';
  modules.forEach((m) => {
    const sessions = groups[m].sort((a, b) => a.session - b.session);
    const title = names[m] || `پودمان ${m}`;

    html += `
      <div class="module-block">
        <div class="module-title">
          <h2>${title}</h2>
          <span class="module-count">${sessions.length} جزوه</span>
        </div>
        <div class="pdf-list">
    `;

    sessions.forEach((s) => {
      const label =
        s.rawName || `جزوه جلسه ${s.session}`;
      html += `
        <a class="pdf-row" href="${s.url}" target="_blank" rel="noopener noreferrer">
          <span class="pdf-icon">PDF</span>
          <span class="pdf-info">
            <strong>${label}</strong>
            <small>پودمان ${s.module} · فایل ${s.name}</small>
          </span>
          <span class="pdf-download">مشاهده / دانلود</span>
        </a>
      `;
    });

    html += `</div></div>`;
  });

  container.innerHTML = html;
}

// ── راه‌انداز خودکار برای هر کانتینری که data-pdf-container دارد ──
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-pdf-container]').forEach(async (el) => {
    const grade = el.dataset.pdfContainer;
    el.innerHTML = '<div class="state-loading">در حال بارگذاری جزوات...</div>';
    try {
      const files = await fetchPdfList(grade);
      renderPdfList(el, files, grade);
    } catch (err) {
      console.error('[PDF Loader]', err);
      el.innerHTML =
        '<div class="state-error">خطا در بارگذاری لیست جزوات. لطفاً چند لحظه بعد تلاش کنید.</div>';
    }
  });
});
