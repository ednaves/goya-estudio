/* =====================================================================
   GOYA TERRA · Limite de texto
   Mede a peça desenhada em tamanho real e diz se algum texto:
   - saiu da arte (ou chegou perto demais da borda);
   - encostou em foto, logotipo, G · T, linha de informações, ficha ou padrão;
   - encostou em outro texto.
   Texto por cima de foto/padrão de FUNDO (que cobre a arte toda) é permitido:
   faz parte do desenho (ex.: legenda sobre a foto).
   ===================================================================== */

const LIMITE_BORDA = 32;     // px mínimos até a borda da arte (a margem da marca é 64; a caixa medida inclui acentos e descendentes)
const ZONA_STORY = { topo: 170, base: 230 };   // faixas que a interface do Instagram cobre
const CAIXA_MAX = 0.42;      // caixa de texto sobre foto: no máximo 42% da altura da arte
const ROTULO_MAX_LINHAS = 4; // legendas e chamadas pequenas (caixa alta)
const FOTO_MIN = { w: 240, h: 400 };   // fotos que se ajustam ao texto não podem encolher além disso
const FOLGA = 6;             // px de folga mínima entre texto e outros elementos

let _medidor = null;
function medidor() {
  if (!_medidor) {
    _medidor = document.createElement('div');
    _medidor.setAttribute('aria-hidden', 'true');
    _medidor.style.cssText = 'position:fixed;left:-40000px;top:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(_medidor);
  }
  return _medidor;
}

const cruza = (a, b, folga = 0) =>
  a.left < b.right + folga && a.right > b.left - folga && a.top < b.bottom + folga && a.bottom > b.top - folga;

// Caixas reais das linhas de texto (não a caixa inteira do bloco)
function caixasDeTexto(el) {
  if (el.classList.contains('caixa') || el.classList.contains('ficha')) return [el.getBoundingClientRect()];
  const r = document.createRange();
  r.selectNodeContents(el);
  return [...r.getClientRects()].filter(x => x.width > 0.5 && x.height > 0.5);
}

function verificarPeca(html) {
  const box = medidor();
  box.innerHTML = html;
  const tela = box.firstElementChild;
  const T = tela.getBoundingClientRect(), area = T.width * T.height;
  const rel = r => ({ left: r.left - T.left, right: r.right - T.left, top: r.top - T.top, bottom: r.bottom - T.top });

  const ehFundo = el => { const r = el.getBoundingClientRect(); return r.width * r.height > area * 0.85; };
  const obstaculos = [...tela.querySelectorAll('.foto, .logo, svg.pc, .info, .padrao, .guia')]
    .filter(el => !((el.classList.contains('foto') || el.classList.contains('padrao')) && ehFundo(el)))
    // nas peças do G · T vale o desenho de cada letra, não a caixa do SVG
    // (o ponto gigante, por exemplo, fica numa caixa muito maior que ele)
    .flatMap(el => el.matches('svg.pc')
      ? [...el.querySelectorAll('path')].map(p => ({ el, r: rel(p.getBoundingClientRect()) }))
      : [{ el, r: rel(el.getBoundingClientRect()) }]);
  // a numeração do carrossel (01 / 08) é fixa: conta como obstáculo, não como texto editável
  tela.querySelectorAll('.contador').forEach(el => obstaculos.push({ el, r: rel(el.getBoundingClientRect()) }));
  const fotoDeFundo = [...tela.querySelectorAll('.foto')].some(ehFundo);
  const sombras = [...tela.querySelectorAll('.sombra')].map(el => rel(el.getBoundingClientRect())).filter(r => r.bottom - r.top < T.height * 0.9);
  const dentroDaSombra = r => sombras.some(s => r.top >= s.top - 4 && r.bottom <= s.bottom + 4);
  const story = tela.classList.contains('story');

  const textos = [...tela.querySelectorAll('.txt, .rot, .caixa, .ficha')]
    .filter(el => !el.classList.contains('contador'))
    .filter((el, i, todos) => !todos.some(o => o !== el && o.contains(el)))   // evita contar duas vezes
    .map(el => ({ el, rs: caixasDeTexto(el).map(rel) }))
    .filter(t => t.rs.length);

  const problemas = [];
  const W = T.width, H = T.height;
  const topoMin = story ? ZONA_STORY.topo : LIMITE_BORDA, baseMax = H - (story ? ZONA_STORY.base : LIMITE_BORDA);
  for (const t of textos) {
    const ehCaixa = t.el.classList.contains('caixa') || t.el.classList.contains('ficha');
    for (const r of t.rs) {
      if (r.left < LIMITE_BORDA || r.top < topoMin || r.right > W - LIMITE_BORDA || r.bottom > baseMax) {
        problemas.push({ tipo: 'borda', el: t.el }); break;
      }
    }
    if (ehCaixa && t.rs[0].bottom - t.rs[0].top > H * CAIXA_MAX) problemas.push({ tipo: 'caixa', el: t.el });
    if (t.el.classList.contains('rot')) {
      const linhas = new Set(t.rs.map(r => Math.round(r.top))).size;
      if (linhas > ROTULO_MAX_LINHAS) problemas.push({ tipo: 'linhas', el: t.el });
    }
    // sobre foto de fundo, o texto precisa ficar na área escurecida (senão perde leitura e cobre a foto)
    if (fotoDeFundo && !ehCaixa && !t.rs.every(dentroDaSombra)) problemas.push({ tipo: 'foto', el: t.el });
    for (const o of obstaculos) {
      if (t.el.contains(o.el) || o.el.contains(t.el)) continue;
      if (t.rs.some(r => cruza(r, o.r, FOLGA))) { problemas.push({ tipo: 'sobrepoe', el: t.el, com: o.el }); }
    }
  }
  // tamanho mínimo de foto só onde há texto empurrando a foto (grades só de fotos são livres)
  const temTexto = textos.length > 0;
  for (const f of temTexto ? tela.querySelectorAll('.foto') : []) {
    const r = f.getBoundingClientRect();
    if (!ehFundo(f) && (r.width < FOTO_MIN.w || r.height < FOTO_MIN.h)) problemas.push({ tipo: 'foto-pequena', el: f });
  }
  for (let i = 0; i < textos.length; i++)
    for (let j = i + 1; j < textos.length; j++)
      if (textos[i].rs.some(a => textos[j].rs.some(b => cruza(a, b, 2))))
        problemas.push({ tipo: 'texto', el: textos[i].el, com: textos[j].el });

  box.innerHTML = '';
  return { ok: problemas.length === 0, problemas };
}

const cabe = (m, d) => verificarPeca(m.render(d)).ok;

/* Quantos caracteres ainda cabem num campo, a partir do texto atual.
   Testa acrescentando palavras comuns até o texto não caber mais. */
function folgaDoCampo(m, d, campo) {
  const atual = String(d[campo] ?? '');
  if (!cabe(m, d)) return 0;
  const enche = n => (atual + (atual && !/\s$/.test(atual) ? ' ' : '') + 'terra '.repeat(Math.ceil(n / 6))).slice(0, atual.length + n);
  let lo = 0, hi = 40;
  while (hi < 1200 && cabe(m, { ...d, [campo]: enche(hi) })) { lo = hi; hi *= 2; }
  if (hi >= 1200) return 999;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cabe(m, { ...d, [campo]: enche(mid) })) lo = mid; else hi = mid;
  }
  return lo;
}

/* Maior começo do texto que ainda cabe (para quando a pessoa cola um texto longo) */
function cortarParaCaber(m, d, campo, texto) {
  let lo = 0, hi = texto.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cabe(m, { ...d, [campo]: texto.slice(0, mid) })) lo = mid; else hi = mid;
  }
  // termina numa palavra inteira, se possível
  const corte = texto.slice(0, lo), espaco = corte.lastIndexOf(' ');
  return espaco > lo * 0.7 ? corte.slice(0, espaco) : corte;
}
