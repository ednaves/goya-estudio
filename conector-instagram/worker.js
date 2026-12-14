/* =====================================================================
   Conector do Instagram · Estúdio de posts Goya Terra
   Cloudflare Worker que guarda o token do Instagram em segredo e devolve
   os últimos posts do perfil para o planejador da grade.

   GET /midia  →  { posts: [{ id, imagem, link, data, tipo }] }

   O token é renovado sozinho (todo dia, pelo agendamento do wrangler.toml)
   e guardado no KV "GOYA_IG". Ver LEIA-ME.md.
   ===================================================================== */

const API = 'https://graph.instagram.com/v21.0';
const ORIGENS = ['https://ednaves.github.io', 'http://localhost:4850', 'http://127.0.0.1:4850'];

function cabecalhos(req) {
  const origem = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGENS.includes(origem) ? origem : ORIGENS[0],
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

// Token atual: o renovado (KV) ou, na primeira vez, o secreto IG_TOKEN
async function token(env) {
  return (await env.GOYA_IG.get('token')) || env.IG_TOKEN;
}

// Renova o token de longa duração (vale 60 dias; pode renovar depois de 24 h)
async function renovar(env) {
  const atual = await token(env);
  const r = await fetch(`${API.replace('/v21.0', '')}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(atual)}`);
  if (!r.ok) throw new Error('renovação falhou: ' + r.status + ' ' + (await r.text()));
  const { access_token } = await r.json();
  await env.GOYA_IG.put('token', access_token);
  await env.GOYA_IG.put('renovado_em', new Date().toISOString());
}

async function midia(env) {
  const campos = 'id,media_type,media_url,thumbnail_url,permalink,timestamp';
  const r = await fetch(`${API}/me/media?fields=${campos}&limit=30&access_token=${encodeURIComponent(await token(env))}`);
  if (!r.ok) throw new Error('instagram ' + r.status + ' ' + (await r.text()));
  const { data = [] } = await r.json();
  return data.map(p => ({
    id: p.id,
    imagem: p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url,
    link: p.permalink,
    data: p.timestamp,
    tipo: p.media_type,          // IMAGE, VIDEO ou CAROUSEL_ALBUM
  }));
}

export default {
  async fetch(req, env) {
    const h = cabecalhos(req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    const url = new URL(req.url);
    try {
      if (url.pathname === '/midia') {
        // guarda 5 minutos para não chamar o Instagram a cada clique
        const cache = await env.GOYA_IG.get('midia', 'json');
        if (cache && Date.now() - cache.em < 5 * 60 * 1000 && !url.searchParams.has('agora')) {
          return new Response(JSON.stringify({ posts: cache.posts, em: cache.em }), { headers: h });
        }
        const posts = await midia(env);
        await env.GOYA_IG.put('midia', JSON.stringify({ posts, em: Date.now() }));
        return new Response(JSON.stringify({ posts, em: Date.now() }), { headers: h });
      }
      return new Response(JSON.stringify({ ok: true, uso: 'GET /midia' }), { headers: h });
    } catch (e) {
      return new Response(JSON.stringify({ erro: String(e.message || e) }), { status: 502, headers: h });
    }
  },
  // agendado (wrangler.toml): renova o token todo dia
  async scheduled(_evento, env) {
    await renovar(env);
  },
};
