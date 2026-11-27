/* =====================================================================
   GOYA TERRA · Série modular (inspirada na referência do Behance)
   e série com o padrão de estratos ampliado.
   Depende de modelos.js.
   ===================================================================== */

const LEGENDA_PADRAO = 'ARQUITETURA\n& CONSTRUÇÃO EM TERRA';

// Área útil de cada formato (onde o símbolo e as fotos se distribuem)
function areaUtil(fmt) {
  const { w, h, m } = FORMATO[fmt];
  return fmt === 'story' ? { x: m, y: 200, w: w - 2 * m, h: h - 200 - 270 } : { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
}

function legendaEm(box, [fx, fy, al, base], conteudo, cor, fmt) {
  const H = FORMATO[fmt].h, lw = 420;
  const x = al === 'right' ? box.x + box.w * fx - lw : box.x + box.w * fx;
  const y = box.y + box.h * fy;
  return rotulo(x, base ? H - y : y, conteudo, cor, { tam: fmt === 'story' ? 21 : 18, base, w: lw, alinhar: al });
}

/* ------------------------- Modular · foto no canto ------------------------- */
function renderModular(fmt, d) {
  const box = areaUtil(fmt), c = COMPOSICOES[d.composicao], par = PAR[d.fundo];
  const cap = fmt === 'story' ? 118 : 104;
  const [x0, y0, x1, y1] = c.foto;
  const fx = box.x + box.w * x0, fy = box.y + box.h * y0;
  return tela(fmt, d.fundo,
    foto(d.foto, fx, fy, box.w * (x1 - x0), box.h * (y1 - y0), d.posFoto) +
    modular(c.simbolo, box, par.texto, cap) +
    (d.legenda !== '' ? legendaEm(box, c.leg, d.legenda || LEGENDA_PADRAO, par.texto, fmt) : ''));
}

/* ----------------------------- Letra gigante ------------------------------ */
function renderLetra(fmt, d) {
  const { m } = FORMATO[fmt], box = areaUtil(fmt), par = PAR[d.fundo], cor = par.texto;
  const prop = n => BB[n].w / MONO_H;            // largura / altura de cada peça
  const story = fmt === 'story';
  const leg = rotulo(m, story ? 270 : m, d.legenda || LEGENDA_PADRAO, cor, { tam: story ? 22 : 19, base: true });
  const livreH = box.h - 70;                      // área acima da legenda
  let arte = '';
  if (d.letra === 'G' || d.letra === 'T') {
    // centralizada na área útil; no story um pouco menor para respirar
    const cap = Math.min(box.w * (story ? 0.74 : 0.9) / prop(d.letra), livreH * (story ? 0.6 : 0.8));
    const lw = cap * prop(d.letra);
    arte = peca(d.letra, cor, cap).html(box.x + (box.w - lw) / 2, box.y + (livreH - cap) / 2);
  } else if (d.letra === 'ponto') {
    const dw = box.w * 0.44, cap = dw / prop('dot');
    // o ponto fica a 165/333 da altura da peça
    arte = peca('dot', cor, cap).html(box.x, box.y + dw * 0.5 - cap * 165 / MONO_H + box.h * 0.1);
  } else { // diagonal gigante, com mais respiro
    const cap = story ? 400 : 300, inset = story ? 40 : 30;
    arte = modular('diagonal', { x: box.x + inset, y: box.y + inset, w: box.w - 2 * inset, h: livreH - 2 * inset }, cor, cap);
  }
  return tela(fmt, d.fundo, arte + leg);
}

MODELOS.push(

  /* ============================ SÉRIE MODULAR ============================ */
  {
    id: 'm01', nome: 'Modular · foto no canto', formato: 'feed', serie: 'modular',
    campos: ['foto', 'posFoto', 'composicao', 'fundo', 'legenda'],
    padrao: { composicao: 'canto-sup', fundo: 'cal' },
    render: d => renderModular('feed', d),
  },

  {
    id: 'm02', nome: 'Letra gigante', formato: 'feed', serie: 'modular',
    campos: ['letra', 'fundo', 'legenda'],
    padrao: { letra: 'G', fundo: 'cal' },
    render: d => renderLetra('feed', d),
  },

  {
    id: 'm03', nome: 'Texto corrido', formato: 'feed', serie: 'modular',
    campos: ['texto', 'rodape1', 'rodape2', 'fundo'],
    padrao: {
      fundo: 'cal', rodape1: 'Novembro / 2026', rodape2: 'Casa Kanowna — Taipa de pilão',
      texto: 'A Casa Kanowna nasceu do próprio terreno. A terra escavada para as fundações voltou como parede, socada camada por camada.\n\nO desafio era equilibrar massa e leveza: paredes grossas que guardam o calor do dia e grandes aberturas que trazem a paisagem para dentro.',
    },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo];
      return tela('feed', d.fundo,
        texto(m, m - 6, w - 2 * m, d.texto, { tam: 46, peso: 400, cor: par.texto, lh: 1.24, ls: -0.005 }) +
        rotulo(m, m, d.rodape1, par.texto, { tam: 18, base: true }) +
        rotulo(w - m - 600, m, d.rodape2, par.texto, { tam: 18, base: true, w: 600, alinhar: 'right' }));
    },
  },

  {
    id: 'm04', nome: 'Carrossel contínuo', formato: 'feed', serie: 'modular',
    campos: ['parte', 'foto', 'posFoto', 'texto', 'texto2', 'fundo'],
    padrao: {
      parte: 1, fundo: 'cal',
      texto: 'As paredes foram socadas com a terra retirada do próprio terreno.\n\nCada faixa guarda um dia de trabalho e um tom diferente do solo.',
      texto2: 'O resultado é uma casa que regula a umidade sozinha e mantém a temperatura estável ao longo do ano.',
    },
    render(d) {
      // Dois slides lidos lado a lado (2160 px): a foto e o símbolo G · T
      // atravessam a divisa. Slide 1 = G; slide 2 = ponto e T.
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], cap = 104;
      const PX = 560, PW = 1080, PY = 400, PH = h - m - cap - 56 - PY;
      const off = d.parte == 2 ? -w : 0;               // deslocamento do slide
      const p = peca('dot', par.texto, cap), t = peca('T', par.texto, cap);
      const txt = { tam: 36, peso: 400, cor: par.texto, lh: 1.26, ls: 0 };
      const conteudo = d.parte == 2
        ? texto(PX + PW + off + 48, m - 6, w - m - (PX + PW + off + 48), d.texto2, txt) +
          p.html((w - p.w) / 2, h - m - cap) + t.html(w - m - t.w, h - m - cap)
        : texto(m, m - 6, PX - m - 48, d.texto, txt) +
          peca('G', par.texto, cap).html(m, h - m - cap);
      return tela('feed', d.fundo, foto(d.foto, PX + off, PY, PW, PH, d.posFoto) + conteudo);
    },
  },

  {
    id: 'm05', nome: 'Chamada', formato: 'feed', serie: 'modular',
    campos: ['foto', 'posFoto', 'titulo', 'legenda', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Estamos\ncontratando', legenda: 'Link na bio\npara saber mais' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo];
      const fw = 470, fh = 560;
      return tela('feed', d.fundo,
        foto(d.foto, w - m - fw, m, fw, fh, d.posFoto) +
        rotulo(w - m - 400, m + fh + 22, d.legenda, par.texto, { tam: 18, w: 400, alinhar: 'right' }) +
        texto(m, m - 14, w - 2 * m, d.titulo, { tam: 112, cor: par.texto, lh: 1.0, base: true }));
    },
  },

  {
    id: 'm06', nome: 'Novo projeto', formato: 'feed', serie: 'modular',
    campos: ['foto', 'posFoto', 'titulo', 'local', 'categoria', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Casa Outback', local: 'Victoria, Austrália', categoria: 'Arquitetura\n& construção' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], cap = 104;
      const fh = 730, iy = m + fh + 30, cw = (w - 2 * m) / 3;
      const col = (i, t, al = 'left') => rotulo(m + cw * i, iy, t, par.texto, { tam: 18, w: cw, alinhar: al });
      return tela('feed', d.fundo,
        foto(d.foto, m, m, w - 2 * m, fh, d.posFoto) +
        col(0, 'NOVO\nPROJETO') + col(1, `${d.titulo}\n${d.local}`.toUpperCase()) + col(2, String(d.categoria).toUpperCase(), 'right') +
        modular('linha-base', areaUtil('feed'), par.texto, cap));
    },
  },

  {
    id: 'm07', nome: 'Manchete', formato: 'feed', serie: 'modular',
    campos: ['titulo', 'foto', 'posFoto', 'texto', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Construir com terra:', texto: 'um processo sem\nincertezas, *do traço\nà última parede.*' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fy = m + 120, fh = 640;
      const sub = br(d.texto).replace(/\*([^*]+)\*/g, `<u style="text-decoration-thickness:3px;text-underline-offset:10px">$1</u>`);
      return tela('feed', d.fundo,
        texto(m, m - 8, w - 2 * m, d.titulo, { tam: 72, cor: par.texto }) +
        foto(d.foto, m, fy, w - 2 * m, fh, d.posFoto) +
        `<div class="txt" style="left:${m}px;top:${fy + fh + 40}px;width:${w - 2 * m}px;font-size:72px;font-weight:300;line-height:1.08;letter-spacing:-.01em;color:${COR[par.texto]}">${sub}</div>`);
    },
  },

  {
    id: 'm08', nome: 'Institucional', formato: 'feed', serie: 'modular',
    campos: ['foto', 'posFoto', 'legenda'],
    padrao: { legenda: 'ARQUITETURA & CONSTRUÇÃO EM TERRA\nDESDE 2018' },
    render(d) {
      const { w, h, m } = FORMATO.feed, fh = 700, lw = 700;
      return tela('feed', 'cal',
        foto(d.foto, 0, 0, w, fh, d.posFoto) +
        rotulo(0, fh + 30, d.legenda, 'pilao', { tam: 18, w, alinhar: 'center' }) +
        logotipo((w - lw) / 2, h - m - alturaLogo(lw), lw, 'laterita'));
    },
  },

  /* =============================== STORIES =============================== */
  {
    id: 's08', nome: 'Story · Modular foto no canto', formato: 'story', serie: 'modular',
    campos: ['foto', 'posFoto', 'composicao', 'fundo', 'legenda'],
    padrao: { composicao: 'direita', fundo: 'cal' },
    render: d => renderModular('story', d),
  },
  {
    id: 's12', nome: 'Story · Aviso com padrão', formato: 'story', serie: 'padrao',
    campos: ['titulo', 'texto', 'padrao'],
    padrao: { titulo: 'Estamos\ncontratando', texto: 'Mestre de obras com experiência em taipa de pilão.\nEnvie seu portfólio pelo direct.', padrao: 'goya-terra-pattern-1-completo' },
    render(d) {
      const { w, h, m } = FORMATO.story, cap = 72, ch = 860;
      return tela('story', 'cal',
        padrao(0, 0, w, h - ch, d.padrao, { zoom: 2.6, pos: '30% 38%' }) +
        texto(m, h - ch + 56, w - 2 * m, d.titulo, { tam: 108, cor: 'pilao' }) +
        texto(m, 270, 700, d.texto, { tam: 30, peso: 400, cor: 'pilao', lh: 1.3, ls: 0, base: true }) +
        monograma(w - m - larguraMonograma(cap), h - 270 - cap, cap, 'laterita'));
    },
  },

  {
    id: 's09', nome: 'Story · Letra gigante', formato: 'story', serie: 'modular',
    campos: ['letra', 'fundo', 'legenda'],
    padrao: { letra: 'G', fundo: 'pilao' },
    render: d => renderLetra('story', d),
  },
);
