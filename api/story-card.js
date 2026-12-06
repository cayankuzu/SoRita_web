import { ImageResponse } from '@vercel/og';

import { loadCardFonts } from './_lib/fonts.js';
import { resolveSharePreview } from './_lib/sharePreview.js';

export const config = {
  runtime: 'edge',
};

function h(type, props, ...children) {
  const flat = children.flat().filter((child) => child !== null && child !== undefined && child !== false);
  return {
    type,
    props: {
      ...props,
      children: flat.length === 1 ? flat[0] : flat.length > 1 ? flat : undefined,
    },
  };
}

function starIcon(size = 28) {
  return {
    type: 'svg',
    props: {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: '#D97706',
      style: { marginRight: 10 },
      children: {
        type: 'path',
        props: {
          d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
        },
      },
    },
  };
}

export default async function handler(request) {
  const [data, fonts] = await Promise.all([
    resolveSharePreview(request.url),
    loadCardFonts(),
  ]);

  const pills = [];
  if (data.rating) {
    pills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FEF3C7',
            color: '#92400E',
            borderRadius: 999,
            padding: '14px 28px',
            fontSize: 32,
            fontWeight: 700,
          },
        },
        starIcon(28),
        data.rating,
      ),
    );
  }
  if (data.placeCount && data.kind !== 'place') {
    pills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F4F4F5',
            color: '#27272A',
            borderRadius: 999,
            padding: '14px 28px',
            fontSize: 32,
            fontWeight: 700,
          },
        },
        `${data.placeCount} mekân`,
      ),
    );
  }
  if (data.ownerUsername) {
    pills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F4F4F5',
            color: '#3F3F46',
            borderRadius: 999,
            padding: '14px 28px',
            fontSize: 32,
            fontWeight: 600,
          },
        },
        data.ownerUsername,
      ),
    );
  }

  const titleSize = data.title.length > 32 ? 60 : 74;

  const element = h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '160px 72px 180px',
        background: 'linear-gradient(160deg, #1E1B24 0%, #2D1922 50%, #4A1E24 100%)',
        fontFamily: 'Inter, InterExt, sans-serif',
      },
    },
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
        },
      },
      h(
        'div',
        {
          style: {
            width: 68,
            height: 68,
            borderRadius: 20,
            backgroundColor: '#FF6B6B',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 38,
            fontWeight: 700,
            marginRight: 20,
          },
        },
        'S',
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: 42,
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
          },
        },
        'SoRita',
      ),
    ),
    h(
      'div',
      {
        style: {
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#FFFFFF',
          borderRadius: 48,
          padding: 64,
          boxShadow: '0 36px 90px rgba(0, 0, 0, 0.36)',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignSelf: 'flex-start',
            backgroundColor: '#FFF0EE',
            color: '#E65555',
            borderRadius: 999,
            padding: '12px 26px',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.08em',
            marginBottom: 36,
          },
        },
        data.badge,
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: titleSize,
            fontWeight: 700,
            color: '#18181B',
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            marginBottom: 28,
          },
        },
        data.title,
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: 34,
            fontWeight: 400,
            color: '#52525B',
            lineHeight: 1.42,
            marginBottom: pills.length > 0 ? 40 : 0,
          },
        },
        data.subtitle,
      ),
      pills.length > 0
        ? h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 16,
              },
            },
            ...pills,
          )
        : null,
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FF6B6B',
            color: '#FFFFFF',
            borderRadius: 999,
            padding: '22px 44px',
            fontSize: 30,
            fontWeight: 700,
            marginBottom: 20,
          },
        },
        'SoRita’da Keşfet',
      ),
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: 24,
            fontWeight: 400,
            color: 'rgba(255, 255, 255, 0.72)',
          },
        },
        'Bağlantı çıkartmasını buraya ekle',
      ),
    ),
  );

  return new ImageResponse(element, {
    width: 1080,
    height: 1920,
    fonts: fonts.length > 0 ? fonts : undefined,
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
