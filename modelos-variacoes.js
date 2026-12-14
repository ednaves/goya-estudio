/* =====================================================================
   GOYA TERRA · Variações invertidas
   Mesmos layouts aprovados, com a ordem vertical trocada: o que estava
   embaixo vai para cima e vice-versa. Id = id do original + "b".
   Depende de modelos.js e modelos-modular.js.
   ===================================================================== */

// Altura aproximada de um texto, para encaixar fotos abaixo/acima dele
function alturaTexto(conteudo, largura, tam, lh, mediaLetra = 0.48) {
  const porLinha = Math.max(1, Math.floor(largura / (tam * mediaLetra)));
  const linhas = String(conteudo || '').split('\n')
    .reduce((n, p) => n + Math.max(1, Math.ceil(p.replace(/\*/g, '').length / porLinha)), 0);
  return linhas * tam * lh;
}

const variacao = (baseId, sufixoNome, extra) => {
  const base = MODELOS.find(m => m.id === baseId);
  return { ...base, id: baseId + 'b', nome: `${base.nome} · ${sufixoNome}`, variacaoDe: baseId, ...extra };
};

MODELOS.push(
  /* ------------------------------- FEED -------------------------------- */
  variacao('f03', 'logo em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, lw = w - 2 * m, lh = alturaLogo(lw);
      const iy = m + lh + 40, fy = iy + alturaInfo() + 40;
      return tela('feed', 'cal',
        logotipo(m, m, lw, 'saibro') +
        info(m, iy, w - 2 * m, 'pilao') +
        foto(d.foto, m, fy, w - 2 * m, h - m - fy, d.posFoto));
    },
  }),

  variacao('f04', 'logo embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, lw = w - 2 * m;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 260, 0.45) + sombra('base', 420, 0.55) +
        info(m, m, w - 2 * m, 'cal') +
        logotipo(m, h - m - alturaLogo(lw), lw, 'cal'));
    },
  }),

  variacao('f05', 'texto embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 96, mw = larguraMonograma(cap);
      return tela('feed', d.fundo,
        monograma(m, m, cap, c.simbolo) +
        info(m + mw + 56, m + cap / 2 - alturaInfo(15) / 2, w - 2 * m - mw - 56, c.texto, 15, true) +
        texto(m, m - 14, w - 2 * m, d.titulo, { tam: 92, cor: c.texto, base: true }));
    },
  }),

  variacao('f06', 'frase em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 92;
      const fx = 404, fw = w - m - fx, fh = 780;
      return tela('feed', d.fundo,
        texto(m, m - 8, w - 2 * m, d.titulo, { tam: 72, cor: c.texto }) +
        foto(d.foto, fx, h - m - fh, fw, fh, d.posFoto) +
        monograma(m, h - m - cap, cap, c.simbolo));
    },
  }),

  variacao('f07', 'logo em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], lw = w - 2 * m, lh = alturaLogo(lw);
      const linhas = [['Local', d.local], ['Ano', d.ano], ['Área', d.area], ['Técnica', d.tecnica], ['Fase', d.fase]].filter(l => l[1]);
      const cor = COR[c.texto], y0 = h - m - linhas.length * 79 - 200;
      const tabela = `<div class="ficha" style="left:${m}px;top:${y0 + 200}px;width:${w - 2 * m}px;color:${cor}">${
        linhas.map(([k, v]) => `<div style="border-top:1.5px solid ${cor}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>`;
      return tela('feed', d.fundo,
        logotipo(m, m, lw, c.simbolo) +
        rotulo(m, y0, 'FICHA TÉCNICA', c.texto, { tam: 18 }) +
        texto(m, y0 + 46, w - 2 * m, d.titulo, { tam: 88, cor: c.texto }) +
        tabela);
    },
  }),

  variacao('f08', 'foto embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, fh = 900, cap = 60;
      return tela('feed', 'cal',
        texto(m, m - 10, 760, d.titulo, { tam: 84, cor: 'pilao' }) +
        rotulo(m, m + 108, `${d.local}  ·  ${d.ano}`.toUpperCase(), 'laterita', { tam: 19 }) +
        monograma(w - m - larguraMonograma(cap), m + 6, cap, 'laterita') +
        rotulo(w - m - 300, m + 108, d.contador, 'pilao', { tam: 19, w: 300, alinhar: 'right' }) +
        foto(d.foto, 0, h - fh, w, fh, d.posFoto));
    },
  }),

  variacao('f10', 'foto em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 70, fw = 380, fh = 475;
      return tela('feed', d.fundo,
        monograma(m, m, cap, c.texto) +
        foto(d.foto, w - m - fw, m, fw, fh, d.posFoto) +
        rotulo(m, m + fh + 56, d.titulo, c.simbolo, { tam: 18 }) +
        texto(m, m + fh + 108, 900, d.texto, { tam: 36, peso: 400, cor: c.texto, lh: 1.28, ls: 0 }));
    },
  }),

  variacao('f11', 'padrão embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 64, ch = 560;
      return tela('feed', 'cal',
        texto(m, m - 10, w - 2 * m - 260, d.titulo, { tam: 92, cor: 'pilao' }) +
        monograma(w - m - larguraMonograma(cap), m + 8, cap, 'laterita') +
        texto(m, h - ch + 48, 640, d.texto, { tam: 26, peso: 400, cor: 'pilao', lh: 1.3, ls: 0, base: true }) +
        padrao(0, ch, w, h - ch, d.padrao, { zoom: 3.4, pos: '30% 62%' }));
    },
  }),

  variacao('f12', 'legenda em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 60;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 420, 0.55) +
        rotulo(m, m, String(d.local).toUpperCase(), 'cal', { tam: 18 }) +
        texto(m, m + 40, 700, d.titulo, { tam: 56, cor: 'cal' }) +
        monograma(w - m - larguraMonograma(cap), m, cap, 'cal'));
    },
  }),

  variacao('m05', 'título em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fw = 470, fh = 560;
      return tela('feed', d.fundo,
        texto(m, m - 14, w - 2 * m, d.titulo, { tam: 112, cor: par.texto, lh: 1.0 }) +
        rotulo(w - m - 400, h - m - fh - 70, d.legenda, par.texto, { tam: 18, w: 400, alinhar: 'right' }) +
        foto(d.foto, w - m - fw, h - m - fh, fw, fh, d.posFoto));
    },
  }),

  variacao('m06', 'foto embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], cap = 104;
      const iy = m + cap + 40, fy = iy + 90, cw = (w - 2 * m) / 3;
      const col = (i, t, al = 'left') => rotulo(m + cw * i, iy, t, par.texto, { tam: 18, w: cw, alinhar: al });
      return tela('feed', d.fundo,
        modular('linha-topo', { x: m, y: m, w: w - 2 * m, h: cap }, par.texto, cap) +
        col(0, 'NOVO\nPROJETO') + col(1, `${d.titulo}\n${d.local}`.toUpperCase()) + col(2, String(d.categoria).toUpperCase(), 'right') +
        foto(d.foto, m, fy, w - 2 * m, h - m - fy, d.posFoto));
    },
  }),

  variacao('m07', 'foto embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m;
      const sub = br(d.texto).replace(/\*([^*]+)\*/g, `<u style="text-decoration-thickness:3px;text-underline-offset:10px">$1</u>`);
      const ty = m + alturaTexto(d.titulo, iw, 72, 1.06) + 20;
      const fy = ty + alturaTexto(d.texto, iw, 72, 1.08, 0.46) + 44;
      return tela('feed', d.fundo,
        texto(m, m - 8, iw, d.titulo, { tam: 72, cor: par.texto }) +
        `<div class="txt" style="left:${m}px;top:${ty}px;width:${iw}px;font-size:72px;font-weight:300;line-height:1.08;letter-spacing:-.01em;color:${COR[par.texto]}">${sub}</div>` +
        foto(d.foto, m, fy, iw, h - m - fy, d.posFoto));
    },
  }),

  variacao('m08', 'logo em cima', {
    render(d) {
      const { w, h, m } = FORMATO.feed, fh = 700, lw = 700;
      return tela('feed', 'cal',
        logotipo((w - lw) / 2, m + 20, lw, 'laterita') +
        rotulo(0, m + 20 + alturaLogo(lw) + 34, d.legenda, 'pilao', { tam: 18, w, alinhar: 'center' }) +
        foto(d.foto, 0, h - fh, w, fh, d.posFoto));
    },
  }),

  /* ------------------------------ STORIES ------------------------------ */
  variacao('s02', 'título em cima', {
    render(d) {
      const { w, h, m } = FORMATO.story, c = PAR[d.fundo], cap = 100;
      const fw = w - 2 * m, fh = Math.round(fw * 1.25), fy = h - 270 - cap - 40 - fh;
      return tela('story', d.fundo,
        texto(m, fy - 150, w - 2 * m, d.titulo, { tam: 64, cor: c.texto }) +
        rotulo(m, fy - 66, String(d.local).toUpperCase(), c.simbolo, { tam: 20 }) +
        foto(d.foto, m, fy, fw, fh, d.posFoto) +
        modular('linha-base', { x: m, y: h - 270 - cap, w: w - 2 * m, h: cap }, c.texto, cap));
    },
  }),

  variacao('s03', 'título em cima', {
    render(d) {
      const { w, h, m } = FORMATO.story, c = PAR[d.fundo], cap = 84;
      const fw = 760, fh = 950, fx = (w - fw) / 2, fy = h - 290 - cap - 50 - fh;
      return tela('story', d.fundo,
        modular('linha-topo', { x: m, y: 200, w: w - 2 * m, h: cap }, c.simbolo, cap) +
        texto(0, fy - 200, w, d.titulo, { tam: 72, cor: c.texto, alinhar: 'center' }) +
        rotulo(0, fy - 80, d.chamada, c.simbolo, { tam: 22, w, alinhar: 'center' }) +
        foto(d.foto, fx, fy, fw, fh, d.posFoto));
    },
  }),

  variacao('s06', 'foto embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.story, fh = 1180, cap = 70, cor = COR.pilao;
      const linhas = [['Local', d.local], ['Ano', d.ano], ['Técnica', d.tecnica]].filter(l => l[1]);
      return tela('story', 'cal',
        texto(m, 210, w - 2 * m - 200, d.titulo, { tam: 80, cor: 'pilao' }) +
        monograma(w - m - larguraMonograma(cap), 226, cap, 'laterita') +
        `<div class="ficha peq" style="left:${m}px;top:${340}px;width:${w - 2 * m}px;color:${cor}">${
          linhas.map(([k, v]) => `<div style="border-top:1.5px solid ${cor}"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div>` +
        foto(d.foto, 0, h - fh, w, fh, d.posFoto));
    },
  }),

  variacao('s07', 'logo em cima', {
    render(d) {
      const { w, h, m } = FORMATO.story, lw = w - 2 * m;
      return tela('story', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 760, 0.6) +
        logotipo(m, 230, lw, 'cal') +
        info(m, 230 + alturaLogo(lw) + 50, w - 2 * m, 'cal', 18));
    },
  }),

  variacao('s12', 'padrão embaixo', {
    render(d) {
      const { w, h, m } = FORMATO.story, cap = 72, ch = 860;
      return tela('story', 'cal',
        monograma(m, 220, cap, 'laterita') +
        texto(m, 340, w - 2 * m, d.titulo, { tam: 108, cor: 'pilao' }) +
        texto(m, 610, 700, d.texto, { tam: 30, peso: 400, cor: 'pilao', lh: 1.3, ls: 0 }) +
        padrao(0, ch, w, h - ch, d.padrao, { zoom: 2.6, pos: '30% 62%' }));
    },
  }),
);
