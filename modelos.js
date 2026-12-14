/* =====================================================================
   GOYA TERRA · Modelos de post e stories
   Cada modelo é uma função: dados -> HTML em tamanho real (1080 px).
   O mesmo código vai virar o motor da ferramenta do cliente.
   ===================================================================== */

const COR = {
  pilao: '#342113', cal: '#FFF7E6', cerne: '#85634E',
  laterita: '#A7482A', saibro: '#CDAE88',
};

const FORMATO = {
  feed:  { w: 1080, h: 1350, m: 64 },   // 4:5
  story: { w: 1080, h: 1920, m: 72 },   // 9:16
};

/* Combinação de cores aprovadas para fundos sólidos:
   fundo -> cor do texto, cor do símbolo, cor de apoio */
const PAR = {
  pilao:    { texto: 'cal',   simbolo: 'saibro',   apoio: 'saibro' },
  laterita: { texto: 'cal',   simbolo: 'pilao',    apoio: 'cal' },
  saibro:   { texto: 'pilao', simbolo: 'cal',      apoio: 'pilao' },
  cal:      { texto: 'pilao', simbolo: 'laterita', apoio: 'cerne' },
  cerne:    { texto: 'cal',   simbolo: 'saibro',   apoio: 'saibro' },
};

/* --------------------------- Símbolo modular --------------------------- */
// Medidas das peças (G, ponto, T) no desenho original do monograma (732 x 333).
let BB = null;
const MONO_H = 333;

function medirPecas() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('style', 'position:absolute;left:-9999px;top:0');
  svg.setAttribute('viewBox', '0 0 732 333');
  document.body.appendChild(svg);
  BB = {};
  for (const n of ['G', 'dot', 'T']) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', GT_PATHS[n]);
    svg.appendChild(p);
    const b = p.getBBox();
    BB[n] = { x: b.x, w: b.width };
  }
  svg.remove();
}

// Uma peça sozinha. "cap" = altura do G em px (todas as peças na mesma escala).
function peca(nome, cor, cap) {
  const b = BB[nome], s = cap / MONO_H;
  const w = b.w * s;
  return {
    w, h: cap,
    html: (x, y) => `<svg class="pc" style="left:${x}px;top:${y}px" width="${w}" height="${cap}" viewBox="${b.x} 0 ${b.w} ${MONO_H}"><path d="${GT_PATHS[nome]}" fill="${COR[cor] || cor}"/></svg>`,
  };
}

// Monograma completo G·T
/* Assinatura compacta: "gt" = G · T lado a lado; "mono" = monograma entrelaçado.
   O modelo escolhe pela opção "Assinatura" (campo marca); MARCA vale durante
   o desenho de cada peça (ver aplicarAssinatura no fim de modelos-grade.js). */
let MARCA = 'gt';
const MONO_ESCALA = 1.3;   // o monograma é vertical: um pouco mais alto que a linha do G · T
const alturaMono = cap => cap * MONO_ESCALA;
function seloMono(x, y, altura, cor) {
  const [, , vw, vh] = MONO_VB.split(' ').map(Number), w = altura * vw / vh;
  return `<svg class="pc mono" style="left:${x}px;top:${y}px" width="${w}" height="${altura}" viewBox="${MONO_VB}">${
    MONO_PATHS.map(d => `<path d="${d}" fill="${COR[cor] || cor}"/>`).join('')}</svg>`;
}
const larguraSelo = altura => { const [, , vw, vh] = MONO_VB.split(' ').map(Number); return altura * vw / vh; };

function monograma(x, y, cap, cor) {
  if (MARCA === 'mono') {
    // centralizado na mesma faixa de altura do G · T
    const h = alturaMono(cap);
    return seloMono(x, y - (h - cap) / 2, h, cor);
  }
  const w = cap * 732 / MONO_H;
  return `<svg class="pc" style="left:${x}px;top:${y}px" width="${w}" height="${cap}" viewBox="0 0 732 333">${
    ['G', 'dot', 'T'].map(n => `<path d="${GT_PATHS[n]}" fill="${COR[cor] || cor}"/>`).join('')}</svg>`;
}
const larguraMonograma = cap => (MARCA === 'mono' ? larguraSelo(alturaMono(cap)) : cap * 732 / MONO_H);

/* As 9 posições do manual (Símbolo modular, pág. 74).
   A ordem não muda (G, ponto, T), nem o tamanho. Muda só a posição. */
const LAYOUTS = {
  'completo':     'Completo',
  'coluna-esq':   '01 Coluna à esquerda',
  'linha-centro': '02 Linha ao centro',
  'diagonal':     '03 Diagonal',
  'coluna-dir':   '04 Coluna à direita',
  'ponto-alto':   '05 Ponto no alto',
  'ponto-baixo':  '06 Ponto embaixo',
  'linha-base':   '07 Linha na base',
  'linha-topo':   '08 Linha no topo',
};

function modular(layout, box, cor, cap) {
  const g = peca('G', cor, cap), d = peca('dot', cor, cap), t = peca('T', cor, cap);
  const L = box.x, R = box.x + box.w, TOP = box.y, BASE = box.y + box.h - cap;
  const MY = box.y + (box.h - cap) / 2, CX = box.x + box.w / 2 - d.w / 2;
  const P = (p, x, y) => p.html(x, y);
  switch (layout) {
    case 'completo': {
      const w = larguraMonograma(cap);
      return monograma(box.x + (box.w - w) / 2, MY, cap, cor);
    }
    case 'coluna-esq':   return P(g, L, TOP) + P(d, L + (g.w - d.w) / 2, MY) + P(t, L, BASE);
    case 'coluna-dir':   return P(g, R - g.w, TOP) + P(d, R - (g.w + d.w) / 2, MY) + P(t, R - t.w, BASE);
    case 'linha-centro': return P(g, L, MY) + P(d, CX, MY) + P(t, R - t.w, MY);
    case 'diagonal':     return P(g, L, TOP) + P(d, CX, MY) + P(t, R - t.w, BASE);
    case 'ponto-alto':   return P(g, L, TOP) + P(d, R - (t.w + d.w) / 2, TOP) + P(t, R - t.w, BASE);
    case 'ponto-baixo':  return P(g, L, TOP) + P(d, L + (g.w - d.w) / 2, BASE) + P(t, R - t.w, BASE);
    case 'linha-base':   return P(g, L, BASE) + P(d, CX, BASE) + P(t, R - t.w, BASE);
    case 'linha-topo':
    default:             return P(g, L, TOP) + P(d, CX, TOP) + P(t, R - t.w, TOP);
  }
}

/* ------------------------------ Elementos ------------------------------ */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const br = s => esc(s).replace(/\n/g, '<br>');

/* Foto recortada no quadro. pos = "x% y%" (ponto de enquadramento) e,
   opcionalmente, "|zoom" no fim: "40% 60%|1.3". */
function foto(src, x, y, w, h, pos = '50% 50%') {
  const [p, z] = String(pos || '50% 50%').split('|');
  const zoom = parseFloat(z) || 1;
  const img = src
    ? `<img src="${src}" style="object-position:${p};transform-origin:${p};transform:scale(${zoom})" alt="">`
    : '';
  return `<div class="foto" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${img}</div>`;
}

function bloco(x, y, w, h, cor) {
  return `<div class="blk" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${COR[cor] || cor}"></div>`;
}

// Degradê discreto para dar leitura ao símbolo sobre a foto
function sombra(lado, h, forca = 0.45) {
  const dir = lado === 'topo' ? 'to bottom' : 'to top';
  const pos = lado === 'topo' ? 'top:0' : 'bottom:0';
  return `<div class="sombra" style="${pos};height:${h}px;background:linear-gradient(${dir}, rgba(30,18,10,${forca}), rgba(30,18,10,0))"></div>`;
}

function logotipo(x, y, w, cor) {
  return `<img class="logo" src="logos/logo-${cor}.svg" style="left:${x}px;top:${y}px;width:${w}px" alt="Goya Terra">`;
}
const alturaLogo = w => w * 186 / 1483;

// Linha de informações da identidade (3 colunas, caixa alta, corpo pequeno)
const INFO = [
  'GOYA TERRA\nARQUITETURA\n& CONSTRUÇÃO',
  'WWW.GOYATERRA.COM\n@GOYATERRA',
  'DO PRIMEIRO\nTRAÇO À ÚLTIMA\nPAREDE.',
];
/* REGRA DA MARCA: o G · T nunca aparece no mesmo quadro que o nome Goya Terra
   (logotipo ou escrito). Quando a linha de informações divide o quadro com o
   G · T, use semNome = true. */
function info(x, y, w, cor, tam = 17, semNome = false) {
  const cols = semNome ? [INFO[0].replace('GOYA TERRA\n', ''), ...INFO.slice(1)] : INFO;
  return `<div class="info" style="left:${x}px;top:${y}px;width:${w}px;color:${COR[cor]};font-size:${tam}px">${
    cols.map(t => `<span>${br(t)}</span>`).join('')}</div>`;
}
// Confere a regra numa peça já desenhada (usada na galeria e na revisão)
const violaRegra = html => /class="pc[ "]/.test(html) && (/class="logo"/.test(html) || /GOYA TERRA/.test(html));
const alturaInfo = (tam = 17) => tam * 1.2 * 3;

function texto(x, y, w, conteudo, { tam = 80, peso = 300, cor = 'pilao', lh = 1.06, ls = -0.01, base = false, alinhar = 'left' } = {}) {
  const pos = base ? `bottom:${y}px` : `top:${y}px`;
  return `<div class="txt" style="left:${x}px;${pos};width:${w}px;font-size:${tam}px;font-weight:${peso};line-height:${lh};letter-spacing:${ls}em;color:${COR[cor]};text-align:${alinhar}">${br(conteudo)}</div>`;
}

function rotulo(x, y, conteudo, cor, { tam = 20, base = false, w = null, alinhar = 'left' } = {}) {
  const pos = base ? `bottom:${y}px` : `top:${y}px`;
  return `<div class="rot" style="left:${x}px;${pos};${w ? `width:${w}px;` : ''}font-size:${tam}px;color:${COR[cor]};text-align:${alinhar}">${br(conteudo)}</div>`;
}

/* Padrão de estratos AMPLIADO: a ideia é parecer a taipa vista de perto,
   com poucas faixas grossas, e não a textura miúda inteira. */
function padrao(x, y, w, h, arquivo, { zoom = 3.2, pos = '35% 45%' } = {}) {
  const largura = Math.max(w * zoom, h * 1.14 * 1.15);
  return `<div class="padrao" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(padroes/${arquivo}.png);background-size:${Math.round(largura)}px auto;background-position:${pos}"></div>`;
}

const PADROES = {
  'estratos':        'goya-terra-pattern-1-completo',
  'linhas-laterita': 'goya-terra-pattern-2-laterita-completo',
  'linhas-pilao':    'goya-terra-pattern-2-pilao-completo',
  'linhas-cerne':    'goya-terra-pattern-2-cerne-completo',
  'linhas-saibro':   'goya-terra-pattern-2-saibro-completo',
  'traco-pilao':     'goya-terra-pattern-3-pilao-completo',
  'traco-cal':       'goya-terra-pattern-3-cal-completo',
};

/* Composições modulares (inspiradas na referência): símbolo nas posições do
   manual + uma foto ancorada num canto da área útil. Foto em frações da área
   útil [x0, y0, x1, y1]. */
const COMPOSICOES = {
  // leg = legenda: [x, y, alinhamento, ancorada pela base?] em frações da área útil
  'canto-sup':     { nome: 'Foto no canto superior',  simbolo: 'ponto-baixo', foto: [0.48, 0, 1, 0.52],       leg: [1, 0.55, 'right', false] },
  'canto-inf':     { nome: 'Foto no canto inferior',  simbolo: 'linha-topo',  foto: [0.5, 0.47, 1, 1],        leg: [0, 1, 'left', true] },
  'larga':         { nome: 'Foto larga',              simbolo: 'ponto-baixo', foto: [0, 0.14, 1, 0.84],       leg: [1, 0, 'right', false] },
  'sup-esq':       { nome: 'Foto no alto à esquerda', simbolo: 'coluna-dir',  foto: [0, 0, 0.7, 0.62],        leg: [0, 0.65, 'left', false] },
  'inf-esq':       { nome: 'Foto embaixo à esquerda', simbolo: 'ponto-alto',  foto: [0, 0.34, 0.68, 1],       leg: [0, 0.31, 'left', true] },
  'direita':       { nome: 'Foto à direita',          simbolo: 'coluna-esq',  foto: [0.36, 0.28, 1, 1],       leg: [1, 0, 'right', false] },
  'centro':        { nome: 'Foto ao centro',          simbolo: 'ponto-alto',  foto: [0.17, 0.16, 0.83, 0.82], leg: [0, 1, 'left', true] },
  'estreita':      { nome: 'Foto estreita ao centro',   simbolo: 'linha-base', foto: [0.3, 0, 0.7, 0.8],      leg: [0, 0, 'left', false] },
  'estreita-esq':  { nome: 'Foto estreita à esquerda',  simbolo: 'linha-base', foto: [0.12, 0, 0.52, 0.8],    leg: [1, 0, 'right', false] },
  'estreita-dir':  { nome: 'Foto estreita à direita',   simbolo: 'linha-base', foto: [0.48, 0, 0.88, 0.8],    leg: [0, 0, 'left', false] },
};

const tela = (fmt, fundo, conteudo) => {
  const F = FORMATO[fmt];
  return `<div class="tela ${fmt}" style="width:${F.w}px;height:${F.h}px;background:${COR[fundo] || fundo}">${conteudo}</div>`;
};

/* =============================== MODELOS =============================== */
const MODELOS = [

  /* ------------------------------ SÓ A FOTO ----------------------------- */
  {
    id: 'f00', nome: 'Só a foto', formato: 'feed', serie: 'foto',
    campos: ['foto'],
    padrao: {},
    render: d => tela('feed', 'pilao', foto(d.foto, 0, 0, FORMATO.feed.w, FORMATO.feed.h, d.posFoto)),
  },
  {
    id: 's00', nome: 'Story · Só a foto', formato: 'story', serie: 'foto',
    campos: ['foto'],
    padrao: {},
    render: d => tela('story', 'pilao', foto(d.foto, 0, 0, FORMATO.story.w, FORMATO.story.h, d.posFoto)),
  },

  /* ----------------------------- FEED 4:5 ----------------------------- */
  {
    id: 'f01', nome: 'Foto + G · T', formato: 'feed', serie: 'foto',
    campos: ['foto', 'posFoto', 'simbolo', 'corSimbolo'],
    padrao: { simbolo: 'linha-topo', corSimbolo: 'cal' },
    render(d) {
      // Proporções do manual (Símbolo modular, pág. 74): letra ≈ 12% do lado
      // menor e margem ≈ 0,6 × a altura da letra.
      const { w, h } = FORMATO.feed, cap = 128, mg = 76;
      const precisaTopo = !['linha-base'].includes(d.simbolo);
      const precisaBase = !['linha-topo', 'completo', 'linha-centro'].includes(d.simbolo);
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        (precisaTopo ? sombra('topo', 360, 0.4) : '') +
        (precisaBase ? sombra('base', 360, 0.4) : '') +
        (['completo', 'linha-centro', 'diagonal'].includes(d.simbolo)
          ? `<div class="sombra" style="top:0;height:100%;background:radial-gradient(ellipse 60% 22% at 50% 50%, rgba(30,18,10,.32), rgba(30,18,10,0))"></div>` : '') +
        modular(d.simbolo, { x: mg, y: mg, w: w - 2 * mg, h: h - 2 * mg }, d.corSimbolo, cap));
    },
  },

  {
    id: 'f02', nome: 'Moldura com foto deslocada', formato: 'feed',
    campos: ['foto', 'posFoto', 'lado', 'fundo'],
    padrao: { lado: 'direita', fundo: 'cal' },
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 104, c = PAR[d.fundo];
      const fw = Math.round(w * 0.6), fh = Math.round(h * 0.7);
      const fx = d.lado === 'direita' ? w - m - fw : m;
      const box = { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
      return tela('feed', d.fundo,
        foto(d.foto, fx, h - m - fh, fw, fh, d.posFoto) +
        modular(d.lado === 'direita' ? 'coluna-esq' : 'coluna-dir', box, c.texto, cap) +
        rotulo(d.lado === 'direita' ? w - m - fw : m, m + 6, d.legenda || 'ARQUITETURA\n& CONSTRUÇÃO EM TERRA', c.texto, { tam: 18 }));
    },
  },

  {
    id: 'f03', nome: 'Foto com assinatura', formato: 'feed',
    campos: ['foto', 'posFoto'],
    padrao: {},
    render(d) {
      const { w, h, m } = FORMATO.feed, lw = w - 2 * m, lh = alturaLogo(lw);
      const fh = 800;
      return tela('feed', 'cal',
        foto(d.foto, m, m, w - 2 * m, fh, d.posFoto) +
        info(m, m + fh + 44, w - 2 * m, 'pilao') +
        logotipo(m, h - m - lh, lw, 'saibro'));
    },
  },

  {
    id: 'f04', nome: 'Capa com logotipo', formato: 'feed',
    campos: ['foto', 'posFoto'],
    padrao: {},
    render(d) {
      const { w, h, m } = FORMATO.feed, lw = w - 2 * m;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 360, 0.5) + sombra('base', 260, 0.45) +
        logotipo(m, m, lw, 'cal') +
        info(m, h - m - alturaInfo(), w - 2 * m, 'cal'));
    },
  },

  {
    id: 'f05', nome: 'Frase', formato: 'feed',
    campos: ['titulo', 'fundo'],
    padrao: { fundo: 'pilao', titulo: 'O que é uma\nparede de taipa\nde pilão?' },
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 96;
      const mw = larguraMonograma(cap);
      return tela('feed', d.fundo,
        texto(m, m - 10, w - 2 * m, d.titulo, { tam: 92, cor: c.texto }) +
        monograma(m, h - m - cap, cap, c.simbolo) +
        info(m + mw + 56, h - m - cap / 2 - alturaInfo(15) / 2, w - 2 * m - mw - 56, c.texto, 15, true));   // centrado na altura do G · T
    },
  },

  {
    id: 'f06', nome: 'Cor, foto e frase', formato: 'feed',
    campos: ['foto', 'posFoto', 'titulo', 'fundo'],
    padrao: { fundo: 'laterita', titulo: 'Cada parede tem\na cor da terra\nque a formou.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 92;
      const fx = 404, fw = w - m - fx, fh = 780;
      return tela('feed', d.fundo,
        monograma(m, m, cap, c.simbolo) +
        foto(d.foto, fx, m, fw, fh, d.posFoto) +
        texto(m, m, w - 2 * m, d.titulo, { tam: 72, cor: c.texto, base: true }));
    },
  },

  {
    id: 'f07', nome: 'Ficha técnica', formato: 'feed',
    campos: ['titulo', 'local', 'ano', 'area', 'tecnica', 'fase', 'fundo'],
    padrao: { fundo: 'saibro', titulo: 'Casa Kanowna', local: 'Kanowna, Austrália', ano: '2018', area: '240 m²', tecnica: 'Taipa de pilão', fase: 'Construída' },
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], lw = w - 2 * m, lh = alturaLogo(lw);
      const linhas = [['Local', d.local], ['Ano', d.ano], ['Área', d.area], ['Técnica', d.tecnica], ['Fase', d.fase]].filter(l => l[1]);
      const cor = COR[c.texto];
      const tabela = `<div class="ficha" style="left:${m}px;top:${m + 200}px;width:${w - 2 * m}px;color:${cor}">${
        linhas.map(([k, v]) => `<div style="border-top:1.5px solid ${cor}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
      return tela('feed', d.fundo,
        rotulo(m, m, 'FICHA TÉCNICA', c.texto, { tam: 18 }) +
        texto(m, m + 46, w - 2 * m, d.titulo, { tam: 88, cor: c.texto }) +
        tabela +
        logotipo(m, h - m - lh, lw, c.simbolo));
    },
  },

  {
    id: 'f08', nome: 'Capa de carrossel (projeto)', formato: 'feed',
    campos: ['foto', 'posFoto', 'titulo', 'local', 'ano', 'contador'],
    padrao: { titulo: 'Casa Kanowna', local: 'Kanowna, Austrália', ano: '2018', contador: '01 / 08' },
    render(d) {
      const { w, h, m } = FORMATO.feed, fh = 900, cap = 60;
      return tela('feed', 'cal',
        foto(d.foto, 0, 0, w, fh, d.posFoto) +
        texto(m, fh + 44, 760, d.titulo, { tam: 84, cor: 'pilao' }) +
        rotulo(m, m, `${d.local}  ·  ${d.ano}`.toUpperCase(), 'laterita', { tam: 19, base: true }) +
        rotulo(w - m - 300, m, d.contador, 'pilao', { tam: 19, base: true, w: 300, alinhar: 'right' }) +
        monograma(w - m - larguraMonograma(cap), fh + 60, cap, 'laterita'));
    },
  },

  {
    id: 'f09', nome: 'Duas fotos', formato: 'feed',
    campos: ['foto', 'posFoto', 'foto2', 'posFoto2', 'fundo'],
    padrao: { fundo: 'cal' },
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 104;
      const g = peca('G', c.texto, cap), p = peca('dot', c.texto, cap), t = peca('T', c.texto, cap);
      const aW = 600, aH = 560, bW = 600, bH = 560;
      return tela('feed', d.fundo,
        foto(d.foto, w - m - aW, m, aW, aH, d.posFoto) +
        foto(d.foto2, m, h - m - bH, bW, bH, d.posFoto2) +
        g.html(m, m) +
        p.html(w - m - (t.w + p.w) / 2, (h - cap) / 2) +
        t.html(w - m - t.w, h - m - cap));
    },
  },

  {
    id: 'f10', nome: 'Texto sobre a obra', formato: 'feed',
    campos: ['titulo', 'texto', 'foto', 'posFoto', 'fundo'],
    padrao: {
      fundo: 'cal', titulo: 'SOBRE A OBRA',
      texto: 'As paredes foram socadas em camadas com a terra retirada do próprio terreno. Cada faixa guarda um dia de trabalho e um tom diferente do solo.\n\nO resultado é uma casa que regula a umidade sozinha e mantém a temperatura estável ao longo do ano.',
    },
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 70;
      const fw = 380, fh = 475;
      return tela('feed', d.fundo,
        rotulo(m, m, d.titulo, c.simbolo, { tam: 18 }) +
        texto(m, m + 52, 820, d.texto, { tam: 36, peso: 400, cor: c.texto, lh: 1.28, ls: 0 }) +
        foto(d.foto, w - m - fw, h - m - fh, fw, fh, d.posFoto) +
        monograma(m, h - m - cap, cap, c.texto));
    },
  },

  {
    id: 'f11', nome: 'Aviso com padrão', formato: 'feed',
    campos: ['titulo', 'texto', 'padrao'],
    padrao: { titulo: 'Estamos\ncontratando', texto: 'Mestre de obras com experiência em taipa de pilão.\nEnvie seu portfólio pelo direct.', padrao: 'goya-terra-pattern-1-completo' },
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 64;
      const ch = 560;
      return tela('feed', 'cal',
        padrao(0, 0, w, h - ch, d.padrao, { zoom: 3.4, pos: '30% 38%' }) +
        texto(m, h - ch + 48, w - 2 * m, d.titulo, { tam: 92, cor: 'pilao' }) +
        texto(m, m - 4, 640, d.texto, { tam: 26, peso: 400, cor: 'pilao', lh: 1.3, ls: 0, base: true }) +
        monograma(w - m - larguraMonograma(cap), h - m - cap, cap, 'laterita'));
    },
  },

  {
    id: 'f12', nome: 'Foto com legenda', formato: 'feed',
    campos: ['foto', 'posFoto', 'titulo', 'local'],
    padrao: { titulo: 'Mural de terra', local: 'Casa Terezópolis · GO' },
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 60;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('base', 420, 0.55) +
        texto(m, m + 40, 700, d.titulo, { tam: 56, cor: 'cal', base: true }) +
        rotulo(m, m, String(d.local).toUpperCase(), 'cal', { tam: 18, base: true }) +
        monograma(w - m - larguraMonograma(cap), h - m - cap, cap, 'cal'));
    },
  },

  /* ---------------------------- STORIES 9:16 --------------------------- */
  {
    id: 's01', nome: 'Story · Foto + G · T', formato: 'story', serie: 'foto',
    campos: ['foto', 'posFoto', 'simbolo', 'corSimbolo'],
    padrao: { simbolo: 'diagonal', corSimbolo: 'cal' },
    render(d) {
      // mesma escala do feed; área útil fora das faixas que o Instagram cobre
      const { w, h } = FORMATO.story, cap = 128, mg = 76;
      return tela('story', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 560, 0.42) + sombra('base', 560, 0.42) +
        (['completo', 'linha-centro', 'diagonal'].includes(d.simbolo)
          ? `<div class="sombra" style="top:0;height:100%;background:radial-gradient(ellipse 60% 16% at 50% 50%, rgba(30,18,10,.3), rgba(30,18,10,0))"></div>` : '') +
        modular(d.simbolo, { x: mg, y: 210, w: w - 2 * mg, h: h - 210 - 280 }, d.corSimbolo, cap));
    },
  },

  {
    id: 's02', nome: 'Story · Moldura', formato: 'story',
    campos: ['foto', 'posFoto', 'titulo', 'local', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Casa Outback', local: 'Victoria, Austrália · 2019' },
    render(d) {
      const { w, h, m } = FORMATO.story, c = PAR[d.fundo], cap = 100;
      const fw = w - 2 * m, fh = Math.round(fw * 1.25), fy = 360;
      return tela('story', d.fundo,
        modular('linha-topo', { x: m, y: 200, w: w - 2 * m, h: cap }, c.texto, cap) +
        foto(d.foto, m, fy, fw, fh, d.posFoto) +
        texto(m, fy + fh + 40, w - 2 * m, d.titulo, { tam: 64, cor: c.texto }) +
        rotulo(m, fy + fh + 124, String(d.local).toUpperCase(), c.simbolo, { tam: 20 }));
    },
  },

  {
    id: 's03', nome: 'Story · Novo post', formato: 'story',
    campos: ['foto', 'posFoto', 'titulo', 'chamada', 'fundo'],
    padrao: { fundo: 'pilao', titulo: 'Casa Terezópolis', chamada: 'NOVO PROJETO NO FEED' },
    render(d) {
      const { w, h, m } = FORMATO.story, c = PAR[d.fundo], cap = 84;
      const fw = 760, fh = 950, fx = (w - fw) / 2, fy = 330;
      return tela('story', d.fundo,
        rotulo(0, 236, d.chamada, c.simbolo, { tam: 22, w, alinhar: 'center' }) +
        foto(d.foto, fx, fy, fw, fh, d.posFoto) +
        texto(0, fy + fh + 44, w, d.titulo, { tam: 72, cor: c.texto, alinhar: 'center' }) +
        modular('linha-base', { x: m, y: 200, w: w - 2 * m, h: h - 200 - 290 }, c.simbolo, cap));
    },
  },

  {
    id: 's05', nome: 'Story · Pergunta', formato: 'story',
    campos: ['titulo', 'chamada', 'fundo'],
    padrao: { fundo: 'saibro', chamada: 'PERGUNTE AO ARQUITETO', titulo: 'Qual a sua dúvida\nsobre construir\ncom terra?' },
    render(d) {
      const { w, h, m } = FORMATO.story, c = PAR[d.fundo], cap = 84;
      return tela('story', d.fundo,
        rotulo(m, 236, d.chamada, c.apoio, { tam: 22 }) +
        texto(m, 290, w - 2 * m, d.titulo, { tam: 88, cor: c.texto }) +
        `<div class="guia" style="left:${m + 60}px;top:900px;width:${w - 2 * m - 120}px;height:420px;border-color:${COR[c.texto]}"><span style="color:${COR[c.texto]}">espaço para a caixa de pergunta</span></div>` +
        modular('linha-base', { x: m, y: 200, w: w - 2 * m, h: h - 200 - 290 }, c.simbolo, cap));
    },
  },

  {
    id: 's06', nome: 'Story · Projeto', formato: 'story',
    campos: ['foto', 'posFoto', 'titulo', 'local', 'ano', 'tecnica'],
    padrao: { titulo: 'Casa Cuiabá', local: 'Cuiabá, MT', ano: '2025', tecnica: 'Taipa de pilão' },
    render(d) {
      const { w, h, m } = FORMATO.story, fh = 1180, cap = 70;
      const cor = COR.pilao;
      const linhas = [['Local', d.local], ['Ano', d.ano], ['Técnica', d.tecnica]].filter(l => l[1]);
      return tela('story', 'cal',
        foto(d.foto, 0, 0, w, fh, d.posFoto) +
        texto(m, fh + 40, w - 2 * m - 200, d.titulo, { tam: 80, cor: 'pilao' }) +
        monograma(w - m - larguraMonograma(cap), fh + 56, cap, 'laterita') +
        `<div class="ficha peq" style="left:${m}px;top:${fh + 170}px;width:${w - 2 * m}px;color:${cor}">${
          linhas.map(([k, v]) => `<div style="border-top:1.5px solid ${cor}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`);
    },
  },

  {
    id: 's07', nome: 'Story · Capa com logotipo', formato: 'story',
    campos: ['foto', 'posFoto'],
    padrao: {},
    render(d) {
      const { w, h, m } = FORMATO.story, lw = w - 2 * m;
      return tela('story', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('base', 900, 0.62) +
        logotipo(m, h - 300 - alturaInfo() - 60 - alturaLogo(lw), lw, 'cal') +
        info(m, h - 300 - alturaInfo(), w - 2 * m, 'cal', 18));
    },
  },
];
