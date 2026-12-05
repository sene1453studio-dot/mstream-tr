export async function onRequest(context) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };

  // Handle CORS preflight requests
  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(context.request.url);
    const path = url.pathname.replace('/api/', '');
    const queryString = url.search;
    const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
    const TMDB_ACCESS_TOKEN =
      context.env.VITE_TMDB_READ_ACCESS_TOKEN ||
      context.env.TMDB_READ_ACCESS_TOKEN;

    if (!TMDB_ACCESS_TOKEN) {
      return new Response(
        JSON.stringify({
          success: false,
          status_code: 401,
          status_message: "TMDB Access Token not configured in environment variables"
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          }
        }
      );
    }

    const upstreamUrl = new URL(`${TMDB_BASE_URL}/${path}`);
    upstreamUrl.search = queryString;
    upstreamUrl.searchParams.set('language', 'tr-TR');
    upstreamUrl.searchParams.set('region', 'TR');
    upstreamUrl.searchParams.set('include_image_language', 'tr-TR,null');

    // Cloudflare Edge Cache check for GET requests
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheUrl = new URL(url);
    cacheUrl.search = upstreamUrl.search;
    const cacheKey = new Request(cacheUrl.toString(), context.request);

    if (cache && context.request.method === 'GET') {
      const cachedResponse = await cache.match(cacheKey);
      if (cachedResponse) {
        const hitHeaders = new Headers(cachedResponse.headers);
        hitHeaders.set('X-Cache-Status', 'HIT');
        Object.entries(corsHeaders).forEach(([k, v]) => hitHeaders.set(k, v));
        return new Response(cachedResponse.body, {
          status: cachedResponse.status,
          statusText: cachedResponse.statusText,
          headers: hitHeaders,
        });
      }
    }

    const response = await fetch(upstreamUrl, {
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${TMDB_ACCESS_TOKEN}`
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      return new Response(
        JSON.stringify(errorData),
        {
          status: response.status,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders,
          }
        }
      );
    }

    const data = await response.json();
    const detailMatch = path.match(/^(movie|tv)\/(\d+)$/);

    if (detailMatch) {
      const [, mediaType, mediaId] = detailMatch;
      const translationsUrl = new URL(
        `${TMDB_BASE_URL}/${mediaType}/${mediaId}/translations`,
      );
      translationsUrl.searchParams.set('language', 'tr-TR');
      const translationsResponse = await fetch(translationsUrl, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${TMDB_ACCESS_TOKEN}`
        }
      });

      if (translationsResponse.ok) {
        const translationsData = await translationsResponse.json();
        const turkishTranslation = translationsData.translations?.find(
          (translation) =>
            translation.iso_3166_1 === 'TR' ||
            translation.iso_639_1 === 'tr',
        );
        const translatedFields = turkishTranslation?.data;

        if (translatedFields) {
          data.title = translatedFields.title || data.title;
          data.name = translatedFields.name || data.name;
          data.overview = translatedFields.overview || data.overview;
          data.tagline = translatedFields.tagline || data.tagline;
        }
      } else {
        console.warn(
          `TMDB Turkish translations unavailable for ${mediaType}/${mediaId}: ${translationsResponse.status}`,
        );
      }
    }

    const responseHeaders = {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'X-Cache-Status': 'MISS',
      ...corsHeaders,
    };

    const edgeResponse = new Response(JSON.stringify(data), {
      status: 200,
      headers: responseHeaders,
    });

    // Store in Cloudflare Edge cache for subsequent hits
    if (cache && context.request.method === 'GET') {
      context.waitUntil(cache.put(cacheKey, edgeResponse.clone()));
    }

    return edgeResponse;
  } catch (error) {
    console.error('API Proxy Error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        status_code: 500,
        status_message: "Internal server error: " + error.message
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        }
      }
    );
  }
}