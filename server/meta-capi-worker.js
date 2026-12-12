/**
 * Meta Conversions API relay (PLACEHOLDER: deploy before launch)
 * -----------------------------------------------------------------
 * Receives browser events from site/assets/js/tracking.js (static site)
 * or shopify/custom-pixel.js and forwards them to Meta's Conversions API with the
 * same event_id, so Meta de-duplicates browser + server copies.
 *
 * Not needed if you use Shopify's "Facebook & Instagram" app with Conversions API on.
 *
 * Deploy as a Cloudflare Worker (free tier is fine):
 *   1. npm create cloudflare@latest capi-relay   (choose "Hello World" Worker)
 *   2. Replace src/index.js with this file.
 *   3. npx wrangler secret put META_ACCESS_TOKEN   (Events Manager → Settings → Conversions API → Generate token)
 *   4. Set vars in wrangler.toml: META_PIXEL_ID, ALLOWED_ORIGIN (e.g. https://www.coldstartsupply.com)
 *   5. npx wrangler deploy → put the URL in settings.tracking.metaCapiEndpoint (static) or META_CAPI_ENDPOINT (Shopify pixel).
 *   6. Test with Events Manager → Test events → META_TEST_EVENT_CODE var, then remove it.
 */

const GRAPH_VERSION = 'v21.0'; // check Meta's current Graph API version before launch

const ALLOWED_EVENTS = new Set(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase']);

async function sha256(value) {
  const data = new TextEncoder().encode(String(value).trim().toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors(env) });

    let body;
    try { body = await request.json(); } catch { return new Response('Bad JSON', { status: 400, headers: cors(env) }); }
    if (!ALLOWED_EVENTS.has(body.event_name) || !body.event_id) {
      return new Response('Bad event', { status: 400, headers: cors(env) });
    }

    const user_data = {
      client_ip_address: request.headers.get('CF-Connecting-IP') || undefined,
      client_user_agent: request.headers.get('User-Agent') || undefined,
      fbp: body.fbp || undefined,
      fbc: body.fbc || undefined
    };
    if (body.email) user_data.em = [await sha256(body.email)];

    const payload = {
      data: [{
        event_name: body.event_name,
        event_time: body.event_time || Math.floor(Date.now() / 1000),
        event_id: body.event_id,
        event_source_url: body.event_source_url,
        action_source: 'website',
        user_data,
        custom_data: body.custom_data || {}
      }]
    };
    if (env.META_TEST_EVENT_CODE) payload.test_event_code = env.META_TEST_EVENT_CODE;

    const url = `https://graph.facebook.com/${GRAPH_VERSION}/${env.META_PIXEL_ID}/events?access_token=${encodeURIComponent(env.META_ACCESS_TOKEN)}`;
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    return new Response(res.ok ? 'ok' : 'upstream error', { status: res.ok ? 200 : 502, headers: cors(env) });
  }
};
