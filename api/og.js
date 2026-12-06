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

function starIcon(size = 22) {
  return {
    type: 'svg',
    props: {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: '#D97706',
      style: { marginRight: 8 },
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

  const metaPills = [];
  if (data.rating) {
    metaPills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#FEF3C7',
            color: '#92400E',
            borderRadius: 999,
            padding: '10px 22px',
            fontSize: 24,
            fontWeight: 700,
          },
        },
        starIcon(22),
        data.rating,
      ),
    );
  }
  if (data.placeCount && data.kind !== 'place') {
    metaPills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F4F4F5',
            color: '#27272A',
            borderRadius: 999,
            padding: '10px 22px',
            fontSize: 24,
            fontWeight: 700,
          },
        },
        `${data.placeCount} mekân`,
      ),
    );
  }
  if (data.ownerUsername) {
    metaPills.push(
      h(
        'div',
        {
          style: {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F4F4F5',
            color: '#3F3F46',
            borderRadius: 999,
            padding: '10px 22px',
            fontSize: 24,
            fontWeight: 600,
          },
        },
        data.ownerUsername,
      ),
    );
  }

  const hasPhoto = Boolean(data.imageUrl);
  const titleFontSize = data.title.length > 36 ? 48 : data.title.length > 22 ? 56 : 64;

  const element = h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 48,
        background: 'linear-gradient(135deg, #FFF7F5 0%, #FFEAE5 52%, #FFDCD6 100%)',
        fontFamily: 'Inter, InterExt, sans-serif',
      },
    },
    h(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          backgroundColor: '#FFFFFF',
          borderRadius: 36,
          padding: 48,
          border: '2px solid #F6DFDB',
          boxShadow: '0 24px 60px rgba(24, 24, 27, 0.08)',
        },
      },
      h(
        'div',
        {
          style: {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            flex: 1,
            paddingRight: hasPhoto ? 36 : 0,
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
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
                  width: 52,
                  height: 52,
                  borderRadius: 16,
                  backgroundColor: '#FF6B6B',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 700,
                  marginRight: 16,
                },
              },
              'S',
            ),
            h(
              'div',
              {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                },
              },
              h(
                'div',
                { style: { display: 'flex', fontSize: 28, fontWeight: 700, color: '#18181B' } },
                'SoRita',
              ),
              h(
                'div',
                { style: { display: 'flex', fontSize: 16, fontWeight: 400, color: '#71717A' } },
                'Sosyal Harita',
              ),
            ),
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FFF0EE',
                color: '#E65555',
                borderRadius: 999,
                padding: '10px 20px',
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.06em',
              },
            },
            data.badge,
          ),
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              flexDirection: 'column',
              marginTop: 20,
              marginBottom: 20,
            },
          },
          h(
            'div',
            {
              style: {
                display: 'flex',
                fontSize: titleFontSize,
                fontWeight: 700,
                color: '#18181B',
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
                marginBottom: 16,
              },
            },
            data.title,
          ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                fontSize: 26,
                fontWeight: 400,
                color: '#52525B',
                lineHeight: 1.38,
              },
            },
            data.subtitle,
          ),
        ),
        h(
          'div',
          {
            style: {
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
          },
          metaPills.length > 0
            ? h(
                'div',
                {
                  style: {
                    display: 'flex',
                    flexDirection: 'row',
                    gap: 12,
                  },
                },
                ...metaPills,
              )
            : h(
                'div',
                {
                  style: {
                    display: 'flex',
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#FF6B6B',
                  },
                },
                'SoRita’da keşfet',
              ),
          h(
            'div',
            {
              style: {
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#18181B',
                color: '#FFFFFF',
                borderRadius: 16,
                padding: '12px 24px',
                fontSize: 20,
                fontWeight: 700,
              },
            },
            'Uygulamada Aç',
          ),
        ),
      ),
      hasPhoto
        ? h(
            'div',
            {
              style: {
                width: 340,
                height: '100%',
                display: 'flex',
                borderRadius: 24,
                overflow: 'hidden',
                backgroundColor: '#FFF0EE',
              },
            },
            h('img', {
              src: data.imageUrl,
              width: 340,
              height: 438,
              style: {
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              },
            }),
          )
        : null,
    ),
  );

  return new ImageResponse(element, {
    width: 1200,
    height: 630,
    fonts: fonts.length > 0 ? fonts : undefined,
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
