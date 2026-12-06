const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RATING_RE = /^[1-5](?:\.[0-9])?$/;
const COUNT_RE = /^[0-9]{1,5}$/;

export const CANONICAL_ORIGIN = 'https://sorita-web.vercel.app';
export const APP_STORE_URL = 'https://apps.apple.com/tr/app/sorita-app/id6762198781?l=tr';
export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.cayan.sorita.socialmap';

export function sanitizeText(value, maxLen = 80) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeUuid(value) {
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  return UUID_RE.test(trimmed) ? trimmed : '';
}

export function sanitizeRating(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 5) {
    return value.toFixed(1).replace(/\.0$/, '');
  }
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  return RATING_RE.test(trimmed) ? trimmed : '';
}

export function sanitizeCount(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 99999) {
    return String(Math.round(value));
  }
  if (typeof value !== 'string') {
    return '';
  }
  const trimmed = value.trim();
  return COUNT_RE.test(trimmed) ? trimmed : '';
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isTrustedPublicSupabaseImage(url, supabaseUrl) {
  if (typeof url !== 'string' || !supabaseUrl) {
    return false;
  }
  try {
    const parsed = new URL(url);
    const expected = new URL(supabaseUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.origin === expected.origin &&
      parsed.pathname.startsWith('/storage/v1/object/public/')
    );
  } catch {
    return false;
  }
}

async function fetchDbPreview({ listId, placeId, userId }) {
  const supabaseUrl =
    typeof process !== 'undefined' && process.env ? process.env.SUPABASE_URL : '';
  const serviceKey =
    typeof process !== 'undefined' && process.env
      ? process.env.SB_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
      : '';

  if (!supabaseUrl || !serviceKey) {
    return null;
  }
  if (!listId && !userId) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/rpc/get_public_share_preview`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({
          p_list_id: listId || null,
          p_place_id: placeId || null,
          p_user_id: userId || null,
        }),
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    const row = Array.isArray(payload) ? payload[0] : payload;
    if (!row || typeof row !== 'object') {
      return null;
    }
    return {
      entityType: sanitizeText(row.entity_type, 16),
      title: sanitizeText(row.title, 90),
      subtitle: sanitizeText(row.subtitle, 140),
      ownerName: sanitizeText(row.owner_name, 60),
      ownerUsername: sanitizeText(row.owner_username, 40),
      rating: sanitizeRating(row.rating),
      placeCount: sanitizeCount(row.place_count),
      imageUrl: isTrustedPublicSupabaseImage(row.image_url, supabaseUrl) ? row.image_url : '',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveSharePreview(requestUrl) {
  const url = new URL(requestUrl);
  const params = url.searchParams;
  const rawKind = params.get('kind') || params.get('k') || '';
  const listId = sanitizeUuid(params.get('listId')) || sanitizeText(params.get('listId'), 64);
  const placeId = sanitizeUuid(params.get('placeId')) || sanitizeText(params.get('placeId'), 64);
  const userId = sanitizeUuid(params.get('userId')) || sanitizeText(params.get('userId'), 64);

  const kind =
    rawKind === 'user' || (userId && !listId)
      ? 'user'
      : rawKind === 'place' || placeId
        ? 'place'
        : 'list';

  const db = await fetchDbPreview({
    listId: sanitizeUuid(listId),
    placeId: sanitizeUuid(placeId),
    userId: sanitizeUuid(userId),
  });

  const resolvedKind =
    db?.entityType === 'place' || db?.entityType === 'list' || db?.entityType === 'user'
      ? db.entityType
      : kind;

  const fallbackTitle =
    resolvedKind === 'place'
      ? 'SoRita Mekân Önerisi'
      : resolvedKind === 'user'
        ? 'SoRita Profili'
        : 'SoRita Mekân Listesi';

  const fallbackSubtitle =
    resolvedKind === 'place'
      ? 'Haritada konumu, notları ve fotoğrafları SoRita’da gör.'
      : resolvedKind === 'user'
        ? 'Favori mekân listelerini ve şehir haritasını SoRita’da keşfet.'
        : 'Özenle seçilmiş mekânları ve harita pinlerini SoRita’da aç.';

  const title = db?.title || sanitizeText(params.get('t'), 90) || fallbackTitle;
  const subtitle = db?.subtitle || sanitizeText(params.get('s'), 140) || fallbackSubtitle;
  const rating = db?.rating || sanitizeRating(params.get('r'));
  const placeCount = db?.placeCount || sanitizeCount(params.get('n'));
  const ownerUsername = db?.ownerUsername || sanitizeText(params.get('o'), 40);
  const imageUrl = db?.imageUrl || '';

  const badge =
    resolvedKind === 'place'
      ? 'MEKÂN ÖNERİSİ'
      : resolvedKind === 'user'
        ? 'SORİTA PROFİLİ'
        : 'MEKÂN LİSTESİ';

  const appDeepLink =
    resolvedKind === 'user' && userId
      ? `sorita://users/${encodeURIComponent(userId)}`
      : listId
        ? `sorita://lists/${encodeURIComponent(listId)}${placeId ? `?placeId=${encodeURIComponent(placeId)}` : ''}`
        : 'sorita://';

  const ogParams = new URLSearchParams();
  ogParams.set('k', resolvedKind);
  if (title) ogParams.set('t', title);
  if (subtitle) ogParams.set('s', subtitle);
  if (rating) ogParams.set('r', rating);
  if (placeCount) ogParams.set('n', placeCount);
  if (ownerUsername) ogParams.set('o', ownerUsername);
  if (listId && sanitizeUuid(listId)) ogParams.set('listId', listId);
  if (placeId && sanitizeUuid(placeId)) ogParams.set('placeId', placeId);
  if (userId && sanitizeUuid(userId)) ogParams.set('userId', userId);

  const origin = CANONICAL_ORIGIN;
  const ogImageUrl = `${origin}/api/og?${ogParams.toString()}`;
  const storyCardUrl = `${origin}/api/story-card?${ogParams.toString()}`;

  const metaDescriptionParts = [];
  if (rating) metaDescriptionParts.push(`★ ${rating}`);
  if (placeCount && resolvedKind !== 'place') metaDescriptionParts.push(`${placeCount} mekân`);
  if (ownerUsername) metaDescriptionParts.push(`@${ownerUsername.replace(/^@/, '')}`);
  if (subtitle) metaDescriptionParts.push(subtitle);
  const metaDescription = metaDescriptionParts.join(' · ').slice(0, 180) || fallbackSubtitle;

  return {
    appDeepLink,
    badge,
    canonicalUrl: url.toString(),
    imageUrl,
    kind: resolvedKind,
    listId,
    metaDescription,
    ogImageUrl,
    ownerUsername: ownerUsername ? `@${ownerUsername.replace(/^@/, '')}` : '',
    placeCount,
    placeId,
    rating,
    storyCardUrl,
    subtitle,
    title,
    userId,
  };
}
