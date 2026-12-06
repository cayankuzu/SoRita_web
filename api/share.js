import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  escapeHtml,
  resolveSharePreview,
} from './_lib/sharePreview.js';

export const config = {
  runtime: 'edge',
};

export default async function handler(request) {
  const data = await resolveSharePreview(request.url);
  const pageTitle = `${data.title} · SoRita`;

  const pills = [];
  if (data.rating) {
    pills.push(`<span class="pill pill-rating">★ ${escapeHtml(data.rating)}</span>`);
  }
  if (data.placeCount && data.kind !== 'place') {
    pills.push(`<span class="pill">${escapeHtml(data.placeCount)} mekân</span>`);
  }
  if (data.ownerUsername) {
    pills.push(`<span class="pill">${escapeHtml(data.ownerUsername)}</span>`);
  }

  const html = `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(data.metaDescription)}" />
    <meta name="apple-itunes-app" content="app-id=6762198781" />

    <meta property="og:site_name" content="SoRita" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:title" content="${escapeHtml(pageTitle)}" />
    <meta property="og:description" content="${escapeHtml(data.metaDescription)}" />
    <meta property="og:url" content="${escapeHtml(data.canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(data.ogImageUrl)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(data.ogImageUrl)}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(pageTitle)}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(pageTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(data.metaDescription)}" />
    <meta name="twitter:image" content="${escapeHtml(data.ogImageUrl)}" />

    <link rel="icon" type="image/png" href="/assets/sorita-app-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        --bg: #fff8f6;
        --surface: #ffffff;
        --ink: #18181b;
        --ink-soft: #52525b;
        --coral: #ff6b6b;
        --coral-dark: #e65555;
        --coral-soft: #fff0ee;
        --border: #f1e6e4;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top right, #ffe5e0 0%, transparent 45%),
          radial-gradient(circle at bottom left, #fff0ec 0%, transparent 45%),
          var(--bg);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px 16px 40px;
      }
      .wrap {
        width: 100%;
        max-width: 460px;
      }
      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 18px;
      }
      .brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: var(--ink);
        font-weight: 800;
        font-size: 18px;
        letter-spacing: -0.02em;
      }
      .brand img {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(255, 107, 107, 0.22);
      }
      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 28px;
        overflow: hidden;
        box-shadow: 0 22px 60px rgba(24, 24, 27, 0.08);
      }
      .hero {
        position: relative;
        width: 100%;
        aspect-ratio: 1200 / 630;
        background: #fff0ee;
        overflow: hidden;
      }
      .hero img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .body {
        padding: 24px 24px 26px;
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: var(--coral-dark);
        background: var(--coral-soft);
        padding: 6px 11px;
        border-radius: 999px;
        margin-bottom: 12px;
      }
      h1 {
        margin: 0 0 8px;
        font-size: 26px;
        line-height: 1.18;
        letter-spacing: -0.03em;
      }
      .subtitle {
        margin: 0 0 16px;
        color: var(--ink-soft);
        font-size: 15px;
        line-height: 1.5;
      }
      .pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 20px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 600;
        background: #f4f4f5;
        color: #27272a;
      }
      .pill-rating {
        background: #fef3c7;
        color: #92400e;
      }
      .cta-primary {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        min-height: 52px;
        border-radius: 16px;
        background: var(--coral);
        color: #ffffff;
        font-weight: 700;
        font-size: 16px;
        text-decoration: none;
        box-shadow: 0 10px 24px rgba(255, 107, 107, 0.32);
        transition: transform 0.14s ease, background 0.14s ease;
      }
      .cta-primary:hover {
        background: var(--coral-dark);
      }
      .cta-primary:active {
        transform: scale(0.985);
      }
      .divider {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 18px 0 14px;
        color: #a1a1aa;
        font-size: 12px;
        font-weight: 600;
      }
      .divider::before,
      .divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: #f1f1f3;
      }
      .stores {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .store-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        padding: 8px 12px;
        border-radius: 14px;
        border: 1px solid #e4e4e7;
        background: #fafafa;
        color: var(--ink);
        font-size: 13px;
        font-weight: 600;
        text-decoration: none;
      }
      .store-btn:hover {
        background: #f4f4f5;
      }
      .foot {
        margin-top: 16px;
        text-align: center;
        font-size: 12px;
        color: #71717a;
      }
      .foot a {
        color: #52525b;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="wrap">
      <header class="topbar">
        <a class="brand" href="/">
          <img src="/assets/sorita-app-icon.png" alt="SoRita" width="36" height="36" />
          <span>SoRita</span>
        </a>
        <a class="store-btn" href="/download/" style="min-height:36px;padding:6px 14px;">İndir ↗</a>
      </header>

      <article class="card">
        <div class="hero">
          <img src="${escapeHtml(data.ogImageUrl)}" alt="${escapeHtml(pageTitle)}" width="1200" height="630" />
        </div>
        <div class="body">
          <div class="eyebrow">${escapeHtml(data.badge)}</div>
          <h1>${escapeHtml(data.title)}</h1>
          <p class="subtitle">${escapeHtml(data.subtitle)}</p>
          ${pills.length > 0 ? `<div class="pills">${pills.join('')}</div>` : ''}
          <a id="open-app" class="cta-primary" href="${escapeHtml(data.appDeepLink)}">
            SoRita’da Aç ↗
          </a>
          <div class="divider">Uygulama yüklü değil mi?</div>
          <div class="stores">
            <a class="store-btn" href="${APP_STORE_URL}" target="_blank" rel="noreferrer">App Store</a>
            <a class="store-btn" href="${PLAY_STORE_URL}" target="_blank" rel="noreferrer">Google Play</a>
          </div>
        </div>
      </article>

      <footer class="foot">
        <a href="/gizlilik.html">Gizlilik</a> · <a href="/kvkk.html">KVKK</a> · <a href="/">sorita-web.vercel.app</a>
      </footer>
    </div>
  </body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
