const FONT_URLS = [
  {
    name: 'Inter',
    weight: 400,
    url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.1/files/inter-latin-400-normal.woff',
  },
  {
    name: 'InterExt',
    weight: 400,
    url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.1/files/inter-latin-ext-400-normal.woff',
  },
  {
    name: 'Inter',
    weight: 700,
    url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.1/files/inter-latin-700-normal.woff',
  },
  {
    name: 'InterExt',
    weight: 700,
    url: 'https://cdn.jsdelivr.net/npm/@fontsource/inter@5.1.1/files/inter-latin-ext-700-normal.woff',
  },
];

let cachedFontsPromise = null;

async function fetchFontBuffer(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return null;
    }
    return await res.arrayBuffer();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function loadCardFonts() {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all(
      FONT_URLS.map(async (entry) => {
        const data = await fetchFontBuffer(entry.url);
        if (!data) {
          return null;
        }
        return {
          name: entry.name,
          data,
          weight: entry.weight,
          style: 'normal',
        };
      }),
    )
      .then((results) => results.filter(Boolean))
      .catch(() => []);
  }
  return cachedFontsPromise;
}
