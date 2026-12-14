/* =====================================================================
   GOYA TERRA · Carrosséis
   Tipos de slide próprios para carrossel (feed 4:5) e estruturas prontas.
   Um carrossel = lista de slides; cada slide usa um modelo (destes ou
   qualquer modelo de feed) + seus textos + fotos tiradas do banco de fotos.
   Depende de modelos.js e modelos-modular.js.
   ===================================================================== */

// *palavra* vira ênfase em itálico (na cor de destaque)
function comEnfase(s, cor) {
  return br(s).replace(/\*([^*]+)\*/g, `<em style="color:${COR[cor] || cor}">$1</em>`);
}
function textoRico(x, y, w, conteudo, { tam = 72, peso = 300, cor = 'pilao', destaque = 'laterita', lh = 1.06, ls = -0.01, base = false, alinhar = 'left' } = {}) {
  const pos = base ? `bottom:${y}px` : `top:${y}px`;
  return `<div class="txt" style="left:${x}px;${pos};width:${w}px;font-size:${tam}px;font-weight:${peso};line-height:${lh};letter-spacing:${ls}em;color:${COR[cor]};text-align:${alinhar}">${comEnfase(conteudo, destaque)}</div>`;
}

const pad2 = n => String(n).padStart(2, '0');
// Numeração discreta "02 / 08" no canto inferior direito
function contador(d, cor) {
  if (!d._total || d.numerar === false) return '';
  const { w, m } = FORMATO.feed;
  return rotulo(w - m - 240, m, `${pad2(d._n)} / ${pad2(d._total)}`, cor, { tam: 18, base: true, w: 240, alinhar: 'right' })
    .replace('class="rot"', 'class="rot contador"');
}
const DESTAQUE = { cal: 'laterita', saibro: 'laterita', pilao: 'saibro', laterita: 'pilao', cerne: 'saibro' };

const TXT_CORPO = { tam: 34, peso: 400, lh: 1.32, ls: 0 };

MODELOS.push(
  {
    id: 'c01', nome: 'Capa · título e foto', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['titulo', 'subtitulo', 'foto', 'posFoto', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Casa Kanowna:\na terra do *próprio\nterreno* virou parede.', subtitulo: '' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fy = 470;
      return tela('feed', d.fundo,
        textoRico(m, m - 10, w - 2 * m, d.titulo, { tam: 76, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        (d.subtitulo ? rotulo(m, fy - 56, d.subtitulo.toUpperCase(), par.texto, { tam: 18 }) : '') +
        foto(d.foto, m, fy, w - 2 * m, h - m - 48 - fy, d.posFoto) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c02', nome: 'Capa · foto inteira com título', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'chamada', 'titulo'],
    padrao: { chamada: 'PROJETO', titulo: 'Uma casa feita\ncom a terra do lugar' },
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 54;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 260, 0.35) + sombra('base', 640, 0.7) +
        monograma((w - larguraMonograma(cap)) / 2, m, cap, 'cal') +
        textoRico(m, m + 60, w - 2 * m, d.titulo, { tam: 76, cor: 'cal', destaque: 'saibro', base: true, alinhar: 'center' }) +
        (d.chamada ? rotulo(0, m + 60 + 76 * 1.06 * String(d.titulo).split('\n').length + 24, d.chamada, 'saibro', { tam: 19, base: true, w, alinhar: 'center' }) : '') +
        contador(d, 'cal'));
    },
  },
  {
    id: 'c03', nome: 'Texto', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['chamada', 'texto', 'fundo'],
    padrao: {
      fundo: 'cal', chamada: 'O PROJETO',
      texto: 'Em 2018, a família pediu uma casa que não brigasse com a paisagem.\n\nA resposta veio do chão: a terra retirada para as fundações foi peneirada, umedecida e socada em fôrmas, camada por camada, até virar as paredes da casa.',
    },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo];
      return tela('feed', d.fundo,
        (d.chamada ? rotulo(m, m, d.chamada, DESTAQUE[d.fundo], { tam: 18 }) : '') +
        textoRico(m, m + (d.chamada ? 56 : 0), w - 2 * m - 40, d.texto, { ...TXT_CORPO, tam: 42, lh: 1.26, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c04', nome: 'Título, texto e foto', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['titulo', 'texto', 'foto', 'posFoto', 'fundo'],
    padrao: {
      fundo: 'cal', titulo: 'Terra do terreno,\n*cor do lugar.*',
      texto: 'Nenhum pigmento foi usado. As faixas mudam de tom porque cada camada veio de uma profundidade diferente do solo.',
    },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fy = 600;
      return tela('feed', d.fundo,
        textoRico(m, m - 8, w - 2 * m, d.titulo, { tam: 62, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        textoRico(m, m + 160, w - 2 * m - 120, d.texto, { ...TXT_CORPO, tam: 30, cor: par.texto }) +
        foto(d.foto, m, fy, w - 2 * m, h - m - 48 - fy, d.posFoto) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c05', nome: 'Foto com caixa de texto', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'texto', 'lado', 'fundo'],
    padrao: { fundo: 'cal', lado: 'esquerda', texto: 'As paredes têm 40 cm de espessura. Elas guardam o calor do dia e devolvem à noite, sem ar-condicionado.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], cw = 560;
      const cx = d.lado === 'direita' ? w - m - cw : m;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        `<div class="caixa txt" style="left:${cx}px;bottom:${m}px;width:${cw}px;padding:34px 36px 38px;background:${COR[d.fundo]};color:${COR[par.texto]};font-size:30px;font-weight:400;line-height:1.32">${comEnfase(d.texto, DESTAQUE[d.fundo])}</div>` +
        (d.lado === 'direita' ? '' : contador(d, 'cal')));
    },
  },
  {
    id: 'c06', nome: 'Foto e texto embaixo', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'texto', 'fundo'],
    padrao: { fundo: 'cal', texto: 'A obra levou oito meses. O trabalho mais lento foi o mais simples: socar a terra, camada por camada, com pilões manuais e pneumáticos.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fh = 860;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, w - 2 * m, fh, d.posFoto) +
        textoRico(m, m + fh + 40, w - 2 * m - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c07', nome: 'Texto e foto embaixo', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['texto', 'foto', 'posFoto', 'fundo'],
    padrao: { fundo: 'cal', texto: 'Por dentro, a parede fica aparente. Não leva reboco nem tinta: a textura das camadas é o próprio acabamento.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fy = 360;
      return tela('feed', d.fundo,
        textoRico(m, m - 4, w - 2 * m - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        foto(d.foto, m, fy, w - 2 * m, h - m - 48 - fy, d.posFoto) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c08', nome: 'Duas fotos', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'foto2', 'posFoto2', 'legenda', 'fundo'],
    padrao: { fundo: 'cal', legenda: 'Fachada e detalhe da parede' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], gap = 16, lh = 60;
      const fh = (h - 2 * m - gap - lh) / 2;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, w - 2 * m, fh, d.posFoto) +
        foto(d.foto2, m, m + fh + gap, w - 2 * m, fh, d.posFoto2) +
        (d.legenda ? rotulo(m, m, String(d.legenda).toUpperCase(), par.texto, { tam: 17, base: true }) : '') +
        contador(d, par.texto));
    },
  },
  {
    id: 'c09', nome: 'Três fotos', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'foto2', 'posFoto2', 'foto3', 'posFoto3', 'fundo'],
    padrao: { fundo: 'cal' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], gap = 16, lh = 60;
      const iw = w - 2 * m, top = 700, bh = h - 2 * m - lh - top - gap, bw = (iw - gap) / 2;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, iw, top, d.posFoto) +
        foto(d.foto2, m, m + top + gap, bw, bh, d.posFoto2) +
        foto(d.foto3, m + bw + gap, m + top + gap, bw, bh, d.posFoto3) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c10', nome: 'Quatro fotos com título', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['titulo', 'foto', 'posFoto', 'foto2', 'posFoto2', 'foto3', 'posFoto3', 'foto4', 'posFoto4', 'fundo'],
    padrao: { fundo: 'cal', titulo: 'Da fôrma *à parede*' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], gap = 16, ty = 150;
      const iw = w - 2 * m, cw = (iw - gap) / 2, ch = (h - m - (m + ty) - gap - 60) / 2, y0 = m + ty;
      return tela('feed', d.fundo,
        textoRico(m, m - 8, iw, d.titulo, { tam: 64, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        foto(d.foto, m, y0, cw, ch, d.posFoto) + foto(d.foto2, m + cw + gap, y0, cw, ch, d.posFoto2) +
        foto(d.foto3, m, y0 + ch + gap, cw, ch, d.posFoto3) + foto(d.foto4, m + cw + gap, y0 + ch + gap, cw, ch, d.posFoto4) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c11', nome: 'Citação', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['chamada', 'texto', 'autor', 'fundo'],
    padrao: { fundo: 'saibro', chamada: 'NO BRIEFING, OS CLIENTES ESCREVERAM', texto: 'Queremos uma casa que pareça ter nascido aqui, e não ter sido trazida de fora.', autor: 'Família Kanowna' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], dest = DESTAQUE[d.fundo];
      return tela('feed', d.fundo,
        (d.chamada ? rotulo(m, m, d.chamada, par.texto, { tam: 18 }) : '') +
        `<div class="aspas" style="left:${m - 6}px;top:${m + 120}px;font-size:220px;color:${COR[dest]}">“</div>` +
        textoRico(m, m + 300, w - 2 * m - 40, d.texto, { tam: 66, cor: par.texto, destaque: dest, lh: 1.12 }) +
        (d.autor ? rotulo(m, m, '— ' + String(d.autor).toUpperCase(), par.texto, { tam: 18, base: true }) : '') +
        contador(d, par.texto));
    },
  },
  {
    id: 'c12', nome: 'Encerramento', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['titulo', 'texto', 'fundo'],
    padrao: { fundo: 'laterita', titulo: 'Quer construir\ncom terra?', texto: 'Fale com a gente pelo direct\nou em goyaterra.com' },
    render(d) {
      // só o logotipo: o G · T não divide o quadro com o nome (regra da marca)
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo];
      const lw = 520;
      return tela('feed', d.fundo,
        textoRico(m, 520, w - 2 * m, d.titulo, { tam: 80, cor: par.texto, destaque: DESTAQUE[d.fundo], alinhar: 'center' }) +
        textoRico(m, 520 + 80 * 1.06 * String(d.titulo).split('\n').length + 40, w - 2 * m, d.texto, { tam: 30, peso: 400, cor: par.texto, lh: 1.3, ls: 0, alinhar: 'center' }) +
        logotipo((w - lw) / 2, h - m - alturaLogo(lw), lw, par.texto === 'cal' ? 'cal' : 'pilao'));
    },
  },
);

/* ----------------- Mais combinações de foto e texto ----------------- */
// Bloco de texto de corpo com altura calculada (para encaixar as fotos)
const corpo = (d, w) => alturaTexto(d.texto, w, TXT_CORPO.tam, TXT_CORPO.lh);
const GAP = 16;

MODELOS.push(
  {
    id: 'c13', nome: 'Texto em cima e duas fotos', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['texto', 'foto', 'posFoto', 'foto2', 'posFoto2', 'fundo'],
    padrao: { fundo: 'cal', texto: 'Duas fachadas, a mesma terra. A diferença de tom vem da luz: de manhã a parede é quase rosa, no fim da tarde fica cor de tijolo.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m;
      const fy = m + corpo(d, iw - 80) + 40, fh = (h - m - 48 - fy - GAP) / 2;
      return tela('feed', d.fundo,
        textoRico(m, m - 4, iw - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        foto(d.foto, m, fy, iw, fh, d.posFoto) +
        foto(d.foto2, m, fy + fh + GAP, iw, fh, d.posFoto2) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c14', nome: 'Foto, texto e foto', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'texto', 'foto2', 'posFoto2', 'fundo'],
    padrao: { fundo: 'cal', texto: 'Do lado de fora, a parede protege. Do lado de dentro, ela *vira acabamento*.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m;
      const th = corpo(d, iw - 80), livre = h - 2 * m - 48 - th - 80, fh = livre / 2;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, iw, fh, d.posFoto) +
        textoRico(m, m + fh + 38, iw - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        foto(d.foto2, m, m + fh + th + 80, iw, fh, d.posFoto2) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c15', nome: 'Duas fotos e texto embaixo', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'foto2', 'posFoto2', 'texto', 'fundo'],
    padrao: { fundo: 'cal', texto: 'Antes e depois da desforma: a parede aparece camada por camada.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m;
      const th = corpo(d, iw - 80), fh = (h - 2 * m - 48 - th - 40 - GAP) / 2;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, iw, fh, d.posFoto) +
        foto(d.foto2, m, m + fh + GAP, iw, fh, d.posFoto2) +
        textoRico(m, m + 2 * fh + GAP + 38, iw - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c16', nome: 'Texto em cima e fotos lado a lado', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['texto', 'foto', 'posFoto', 'foto2', 'posFoto2', 'fundo'],
    padrao: { fundo: 'cal', texto: 'O mesmo material em duas escalas: a fachada inteira e o detalhe da *textura*.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m, cw = (iw - GAP) / 2;
      const fy = m + corpo(d, iw - 80) + 40;
      return tela('feed', d.fundo,
        textoRico(m, m - 4, iw - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        foto(d.foto, m, fy, cw, h - m - 48 - fy, d.posFoto) +
        foto(d.foto2, m + cw + GAP, fy, cw, h - m - 48 - fy, d.posFoto2) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c17', nome: 'Fotos lado a lado e texto embaixo', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'foto2', 'posFoto2', 'texto', 'fundo'],
    padrao: { fundo: 'cal', texto: 'Luz natural o dia inteiro: as aberturas foram desenhadas a partir do caminho do sol.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], iw = w - 2 * m, cw = (iw - GAP) / 2;
      const th = corpo(d, iw - 80), fh = h - 2 * m - 48 - th - 40;
      return tela('feed', d.fundo,
        foto(d.foto, m, m, cw, fh, d.posFoto) +
        foto(d.foto2, m + cw + GAP, m, cw, fh, d.posFoto2) +
        textoRico(m, m + fh + 38, iw - 80, d.texto, { ...TXT_CORPO, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c18', nome: 'Foto vertical e texto ao lado', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'chamada', 'texto', 'lado', 'fundo'],
    padrao: { fundo: 'cal', lado: 'esquerda', chamada: 'O DETALHE', texto: 'Cada faixa tem cerca de 15 cm. É a altura de uma camada de terra depois de socada.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], fw = 500, tw = w - 2 * m - fw - 56;
      const fx = d.lado === 'direita' ? w - m - fw : m, tx = d.lado === 'direita' ? m : m + fw + 56;
      return tela('feed', d.fundo,
        foto(d.foto, fx, m, fw, h - 2 * m - 48, d.posFoto) +
        (d.chamada ? rotulo(tx, m, d.chamada, DESTAQUE[d.fundo], { tam: 18 }) : '') +
        textoRico(tx, m + (d.chamada ? 50 : 0), tw, d.texto, { ...TXT_CORPO, tam: 32, cor: par.texto, destaque: DESTAQUE[d.fundo] }) +
        contador(d, par.texto));
    },
  },
  {
    id: 'c19', nome: 'Capa · título em cima e foto inteira', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'chamada', 'titulo'],
    padrao: { chamada: 'PROJETO', titulo: 'Uma casa feita\ncom a terra do lugar' },
    render(d) {
      const { w, h, m } = FORMATO.feed, cap = 54;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        sombra('topo', 640, 0.7) + sombra('base', 240, 0.35) +
        (d.chamada ? rotulo(0, m, d.chamada, 'saibro', { tam: 19, w, alinhar: 'center' }) : '') +
        textoRico(m, m + 46, w - 2 * m, d.titulo, { tam: 76, cor: 'cal', destaque: 'saibro', alinhar: 'center' }) +
        monograma((w - larguraMonograma(cap)) / 2, h - m - cap, cap, 'cal') +
        contador(d, 'cal'));
    },
  },
  {
    id: 'c20', nome: 'Foto com caixa de texto em cima', formato: 'feed', serie: 'carrossel', soCarrossel: true,
    campos: ['foto', 'posFoto', 'texto', 'lado', 'fundo'],
    padrao: { fundo: 'cal', lado: 'direita', texto: 'O beiral largo protege a parede da chuva. É ele que garante que a terra dure.' },
    render(d) {
      const { w, h, m } = FORMATO.feed, par = PAR[d.fundo], cw = 560;
      const cx = d.lado === 'direita' ? w - m - cw : m;
      return tela('feed', 'pilao',
        foto(d.foto, 0, 0, w, h, d.posFoto) +
        `<div class="caixa txt" style="left:${cx}px;top:${m}px;width:${cw}px;padding:34px 36px 38px;background:${COR[d.fundo]};color:${COR[par.texto]};font-size:30px;font-weight:400;line-height:1.32">${comEnfase(d.texto, DESTAQUE[d.fundo])}</div>` +
        contador(d, 'cal'));
    },
  },
);

/* ---------------------------- Estruturas prontas ---------------------------- */
const ESTRUTURAS = [
  {
    id: 'projeto', nome: 'Apresentação de projeto',
    descricao: 'Capa com foto, texto do projeto, fotos com legenda, grade e ficha técnica.',
    slides: [
      { tipo: 'c02' },
      { tipo: 'c03' },
      { tipo: 'f00' },
      { tipo: 'c05' },
      { tipo: 'c09' },
      { tipo: 'f07', dados: { fundo: 'cal' } },
      { tipo: 'c06' },
      { tipo: 'c12' },
    ],
  },
  {
    id: 'historia', nome: 'História / estudo de caso',
    descricao: 'Narrativa em sequência: título, foto e texto alternados, citação e chamada final.',
    slides: [
      { tipo: 'c01' },
      { tipo: 'c06' },
      { tipo: 'c07' },
      { tipo: 'c11' },
      { tipo: 'c05', dados: { lado: 'direita', texto: 'A casa ficou pronta em 2018. Seis anos depois, as paredes continuam sem uma fissura.' } },
      { tipo: 'c04' },
      { tipo: 'c12' },
    ],
  },
  {
    id: 'ensaio', nome: 'Ensaio de fotos',
    descricao: 'Para mostrar a obra pelas fotos: capa, sequência de fotos inteiras e assinatura.',
    slides: [
      { tipo: 'c02', dados: { chamada: 'ENSAIO', titulo: 'Casa Kanowna' } },
      { tipo: 'f00' },
      { tipo: 'f00' },
      { tipo: 'c08' },
      { tipo: 'f00' },
      { tipo: 'f00' },
      { tipo: 'm08' },
    ],
  },
  {
    id: 'modular', nome: 'Carrossel modular',
    descricao: 'O grid da marca: G · T em poucos slides, intercalado com fotos e texto, e o carrossel contínuo.',
    slides: [
      { tipo: 'f08', dados: { contador: '' } },
      { tipo: 'f00' },
      { tipo: 'm01', dados: { composicao: 'estreita-esq' } },
      { tipo: 'c06' },
      { tipo: 'm04', dados: { parte: 1 } },
      { tipo: 'm04', dados: { parte: 2 } },
      { tipo: 'f00' },
      { tipo: 'c03', dados: { chamada: 'O GRID', texto: 'Cada projeto tem um *sistema*: as peças se repetem, mudam de lugar e nunca perdem a ordem.' } },
    ],
  },
  {
    id: 'processo', nome: 'Processo de obra',
    descricao: 'Do canteiro ao resultado: grades de fotos, etapas explicadas e chamada.',
    slides: [
      { tipo: 'c01', dados: { titulo: 'Do primeiro traço\n*à última parede.*', subtitulo: 'Processo de obra' } },
      { tipo: 'c10' },
      { tipo: 'c03', dados: { chamada: 'ETAPA 1', texto: 'A terra é peneirada e testada. A umidade certa é o que garante que a parede fique firme depois de seca.' } },
      { tipo: 'c08', dados: { legenda: 'Fôrmas e compactação' } },
      { tipo: 'c03', dados: { chamada: 'ETAPA 2', texto: 'Camadas de 15 cm são socadas até ficarem com metade da altura. Depois, a fôrma sobe e o processo se repete.' } },
      { tipo: 'f00' },
      { tipo: 'c12' },
    ],
  },
  {
    id: 'detalhes', nome: 'Detalhes do projeto',
    descricao: 'Fotos e textos combinados de jeitos diferentes: duas fotos, foto ao lado do texto, texto entre fotos.',
    slides: [
      { tipo: 'c19' },
      { tipo: 'c13' },
      { tipo: 'c18' },
      { tipo: 'c14' },
      { tipo: 'c17' },
      { tipo: 'c20' },
      { tipo: 'c18', dados: { lado: 'direita', chamada: 'O ACABAMENTO', texto: 'Sem reboco e sem tinta. A parede de terra fica aparente por dentro e por fora.' } },
      { tipo: 'c15' },
      { tipo: 'c12' },
    ],
  },
  {
    id: 'educativo', nome: 'Conteúdo educativo',
    descricao: 'Pergunta, explicação em textos curtos e uma foto de apoio. Bom para tirar dúvidas.',
    slides: [
      { tipo: 'f05', dados: { titulo: 'Taipa de pilão\naguenta chuva?' } },
      { tipo: 'c03', dados: { chamada: 'RESPOSTA CURTA', texto: 'Aguenta. O segredo está em *proteger a base e o topo*: bom beiral em cima e uma base que não deixa a água subir do chão.' } },
      { tipo: 'c04', dados: { titulo: 'Beiral largo,\n*parede seca.*', texto: 'Com o telhado avançando sobre a parede, a chuva quase não toca a superfície de terra.' } },
      { tipo: 'c11', dados: { chamada: 'UM ERRO COMUM', texto: 'Impermeabilizar a parede inteira. A terra precisa respirar.', autor: 'Rodrigo Rocha, arquiteto' } },
      { tipo: 'c12', dados: { titulo: 'Ficou alguma\ndúvida?', texto: 'Mande pelo direct.\nA gente responde nos stories.' } },
    ],
  },
];

/* ------------------------------- Motor -------------------------------- */
const SLOTS_FOTO = ['foto', 'foto2', 'foto3', 'foto4'];
const fotosDoTipo = tipo => {
  const m = MODELOS.find(x => x.id === tipo);
  return m ? SLOTS_FOTO.filter(f => m.campos.includes(f)) : [];
};

// Cria os slides de uma estrutura (cópia editável)
function novoCarrossel(estruturaId) {
  const e = ESTRUTURAS.find(x => x.id === estruturaId);
  return e.slides.map(s => ({ tipo: s.tipo, dados: { ...(s.dados || {}) }, fotos: [] }));
}

// Distribui as fotos do banco pelos slides, em ordem (sem repetir enquanto houver fotos)
function distribuirFotos(slides, total) {
  let k = 0;
  slides.forEach((s, i) => {
    if (s.tipo === 'm04' && s.dados.parte == 2 && i > 0 && slides[i - 1].tipo === 'm04') {
      s.fotos = [...slides[i - 1].fotos];
      return;
    }
    s.fotos = fotosDoTipo(s.tipo).map(() => (total ? (k++ % total) : null));
  });
}

// Garante que um slide tenha índices para todos os seus espaços de foto
function ajustarFotosDoSlide(s, total, inicio = 0) {
  const n = fotosDoTipo(s.tipo).length;
  s.fotos = (s.fotos || []).slice(0, n);
  while (s.fotos.length < n) s.fotos.push(total ? (inicio + s.fotos.length) % total : null);
}

function dadosDoSlide(s, banco, i, total) {
  const m = MODELOS.find(x => x.id === s.tipo);
  const d = { ...m.padrao, ...s.dados, _n: i + 1, _total: total };
  SLOTS_FOTO.forEach((f, j) => {
    const idx = s.fotos?.[j];
    d[f] = idx != null && banco[idx] ? banco[idx] : '';
  });
  if (d.legenda === '-') d.legenda = ' ';
  return d;
}

const renderSlide = (s, banco, i, total) =>
  MODELOS.find(x => x.id === s.tipo).render(dadosDoSlide(s, banco, i, total));

// os slides de carrossel também ganham a opção G · T / monograma
if (typeof aplicarAssinatura === 'function') aplicarAssinatura();
