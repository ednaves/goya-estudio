/* =====================================================================
   GOYA TERRA · Grades de fotos
   - "Duas fotos" (com G · T) ganha várias composições.
   - Grades só com fotos (sem marca, sem texto): 2, 3 e 4 fotos.
   As fotos são definidas em frações da área útil [x0, y0, x1, y1];
   o espaço entre elas é sempre o mesmo (VAO), como no resto da marca.
   Depende de modelos.js.
   ===================================================================== */

const VAO = 24;

// Converte frações da área útil em px, abrindo o vão só nas bordas internas
function retangulo(box, [x0, y0, x1, y1]) {
  const a = v => (v > 0.001 ? VAO / 2 : 0), b = v => (v < 0.999 ? VAO / 2 : 0);
  const x = box.x + box.w * x0 + a(x0), y = box.y + box.h * y0 + a(y0);
  return { x, y, w: box.x + box.w * x1 - b(x1) - x, h: box.y + box.h * y1 - b(y1) - y };
}
function desenharFotos(d, box, rects) {
  return rects.map((r, j) => {
    const q = retangulo(box, r), f = j === 0 ? 'foto' : 'foto' + (j + 1), p = j === 0 ? 'posFoto' : 'posFoto' + (j + 1);
    return foto(d[f] || d.foto, q.x, q.y, q.w, q.h, d[p]);
  }).join('');
}

/* ------------------- Duas fotos com G · T: composições ------------------- */
const ARRANJOS_DUAS = {
  escada:      { nome: 'Escada',             fotos: [[0.37, 0, 1, 0.46], [0, 0.54, 0.63, 1]], simbolo: 'escada' },
  lado:        { nome: 'Lado a lado',        fotos: [[0, 0.16, 0.5, 0.84], [0.5, 0.16, 1, 0.84]], simbolo: 'linha-topo' },
  'coluna-dir':{ nome: 'Coluna à direita',   fotos: [[0.34, 0, 1, 0.5], [0.34, 0.5, 1, 1]], simbolo: 'coluna-esq' },
  'coluna-esq':{ nome: 'Coluna à esquerda',  fotos: [[0, 0, 0.66, 0.5], [0, 0.5, 0.66, 1]], simbolo: 'coluna-dir' },
  centro:      { nome: 'Centro',             fotos: [[0.24, 0, 0.76, 0.5], [0.24, 0.5, 0.76, 1]], simbolo: 'coluna-esq' },
  grande:      { nome: 'Grande e pequena',   fotos: [[0, 0.16, 1, 0.7], [0.56, 0.7, 1, 1]], simbolo: 'linha-topo' },
  desencontro: { nome: 'Desencontro',        fotos: [[0.56, 0, 1, 0.64], [0, 0.36, 0.44, 1]], simbolo: 'diagonal' },
};

{
  const f09 = MODELOS.find(m => m.id === 'f09');
  f09.campos = ['arranjo', 'foto', 'posFoto', 'foto2', 'posFoto2', 'fundo'];
  f09.padrao = { ...f09.padrao, arranjo: 'escada' };
  f09.arranjos = Object.fromEntries(Object.entries(ARRANJOS_DUAS).map(([k, v]) => [k, v.nome]));
  f09.render = function (d) {
    const { w, h, m } = FORMATO.feed, c = PAR[d.fundo], cap = 104;
    const a = ARRANJOS_DUAS[d.arranjo] || ARRANJOS_DUAS.escada;
    const box = { x: m, y: m, w: w - 2 * m, h: h - 2 * m };
    let simbolo;
    if (a.simbolo === 'escada') {
      const g = peca('G', c.texto, cap), p = peca('dot', c.texto, cap), t = peca('T', c.texto, cap);
      simbolo = g.html(m, m) + p.html(w - m - (t.w + p.w) / 2, (h - cap) / 2) + t.html(w - m - t.w, h - m - cap);
    } else simbolo = modular(a.simbolo, box, c.texto, cap);
    return tela('feed', d.fundo, desenharFotos(d, box, a.fotos) + simbolo);
  };
}

/* ------------------- Grades só com fotos (sem marca) ------------------- */
const ARRANJOS_GRADE = {
  2: {
    lado:        { nome: 'Lado a lado',       fotos: [[0, 0.14, 0.5, 0.86], [0.5, 0.14, 1, 0.86]] },
    empilhadas:  { nome: 'Empilhadas',        fotos: [[0, 0, 1, 0.5], [0, 0.5, 1, 1]] },
    escada:      { nome: 'Escada',            fotos: [[0, 0, 0.6, 0.48], [0.4, 0.52, 1, 1]] },
    grande:      { nome: 'Grande e pequena',  fotos: [[0, 0, 1, 0.68], [0.6, 0.68, 1, 1]] },
    centro:      { nome: 'Centro',            fotos: [[0.2, 0.04, 0.8, 0.5], [0.2, 0.5, 0.8, 0.96]] },
    desencontro: { nome: 'Desencontro',       fotos: [[0, 0.08, 0.5, 0.7], [0.5, 0.3, 1, 0.92]] },
    respiro:     { nome: 'Muito respiro',     fotos: [[0.08, 0.1, 0.46, 0.5], [0.54, 0.5, 0.92, 0.9]] },
  },
  3: {
    coluna:      { nome: 'Grande e coluna',   fotos: [[0, 0, 0.6, 1], [0.6, 0, 1, 0.5], [0.6, 0.5, 1, 1]] },
    topo:        { nome: 'Uma em cima',       fotos: [[0, 0, 1, 0.52], [0, 0.52, 0.5, 1], [0.5, 0.52, 1, 1]] },
    base:        { nome: 'Uma embaixo',       fotos: [[0, 0, 0.5, 0.48], [0.5, 0, 1, 0.48], [0, 0.48, 1, 1]] },
    faixas:      { nome: 'Três faixas',       fotos: [[0, 0.16, 0.333, 0.84], [0.333, 0.16, 0.667, 0.84], [0.667, 0.16, 1, 0.84]] },
    diagonal:    { nome: 'Diagonal',          fotos: [[0, 0, 0.46, 0.33], [0.27, 0.335, 0.73, 0.665], [0.54, 0.67, 1, 1]] },
    espalhadas:  { nome: 'Espalhadas',        fotos: [[0.46, 0, 1, 0.38], [0, 0.3, 0.42, 0.68], [0.3, 0.74, 0.78, 1]] },
    centro:      { nome: 'Coluna central',    fotos: [[0.25, 0, 0.75, 0.333], [0.25, 0.333, 0.75, 0.667], [0.25, 0.667, 0.75, 1]] },
  },
  4: {
    grade:       { nome: 'Grade 2 × 2',       fotos: [[0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5], [0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]] },
    mosaico:     { nome: 'Mosaico',           fotos: [[0, 0, 0.64, 0.62], [0.64, 0, 1, 0.31], [0.64, 0.31, 1, 0.62], [0, 0.62, 1, 1]] },
    faixas:      { nome: 'Quatro faixas',     fotos: [[0, 0.2, 0.25, 0.8], [0.25, 0.2, 0.5, 0.8], [0.5, 0.2, 0.75, 0.8], [0.75, 0.2, 1, 0.8]] },
    xadrez:      { nome: 'Xadrez',            fotos: [[0, 0, 0.48, 0.38], [0.52, 0.12, 1, 0.5], [0, 0.5, 0.48, 0.88], [0.52, 0.62, 1, 1]] },
    centro:      { nome: 'Centro com respiro', fotos: [[0.14, 0.14, 0.5, 0.5], [0.5, 0.14, 0.86, 0.5], [0.14, 0.5, 0.5, 0.86], [0.5, 0.5, 0.86, 0.86]] },
    base:        { nome: 'Grande e três',     fotos: [[0, 0, 1, 0.64], [0, 0.64, 0.333, 1], [0.333, 0.64, 0.667, 1], [0.667, 0.64, 1, 1]] },
    lateral:     { nome: 'Grande e lateral',  fotos: [[0, 0, 0.68, 1], [0.68, 0, 1, 0.333], [0.68, 0.333, 1, 0.667], [0.68, 0.667, 1, 1]] },
  },
};

for (const n of [2, 3, 4]) {
  const lista = ARRANJOS_GRADE[n], primeiro = Object.keys(lista)[0];
  const fotos = ['foto', 'posFoto', 'foto2', 'posFoto2', 'foto3', 'posFoto3', 'foto4', 'posFoto4'].slice(0, n * 2);
  MODELOS.push({
    id: 'g0' + n, nome: `Grade · ${n} fotos`, formato: 'feed', serie: 'grade',
    campos: ['arranjo', ...fotos, 'fundo'],
    padrao: { arranjo: primeiro, fundo: 'cal' },
    arranjos: Object.fromEntries(Object.entries(lista).map(([k, v]) => [k, v.nome])),
    render(d) {
      const { w, h, m } = FORMATO.feed;
      const a = lista[d.arranjo] || lista[primeiro];
      return tela('feed', d.fundo, desenharFotos(d, { x: m, y: m, w: w - 2 * m, h: h - 2 * m }, a.fotos));
    },
  });
}

/* ------------------------- Foto com moldura (1 foto) ------------------------- */
// O branco aqui é só para moldura (a marca usa o cal); o resto da paleta também vale.
COR.branco = '#FFFFFF';
PAR.branco = { ...PAR.cal };
const FUNDOS_MOLDURA = ['cal', 'branco', 'saibro', 'pilao', 'laterita'];
// retângulos em frações da arte inteira [x0, y0, x1, y1]
const MOLDURAS = {
  feed: {
    fina:      { nome: 'Moldura fina',      r: [0.059, 0.047, 0.941, 0.953] },
    larga:     { nome: 'Moldura larga',     r: [0.13, 0.104, 0.87, 0.896] },
    polaroid:  { nome: 'Base mais alta',    r: [0.059, 0.047, 0.941, 0.80] },
    quadrada:  { nome: 'Quadrada',          r: [0.096, 0.177, 0.904, 0.823] },
    paisagem:  { nome: 'Paisagem',          r: [0.059, 0.265, 0.941, 0.735] },
    retrato:   { nome: 'Retrato estreito',  r: [0.22, 0.13, 0.78, 0.87] },
    deslocada: { nome: 'Deslocada',         r: [0.059, 0.047, 0.70, 0.70] },
    alto:      { nome: 'Foto no alto',      r: [0.059, 0.047, 0.941, 0.56] },
  },
  story: {
    fina:      { nome: 'Moldura fina',      r: [0.067, 0.104, 0.933, 0.86] },
    larga:     { nome: 'Moldura larga',     r: [0.13, 0.15, 0.87, 0.82] },
    quadrada:  { nome: 'Quadrada',          r: [0.067, 0.26, 0.933, 0.747] },
    retrato:   { nome: 'Retrato',           r: [0.13, 0.17, 0.87, 0.73] },
    paisagem:  { nome: 'Paisagem',          r: [0.067, 0.33, 0.933, 0.66] },
  },
};
for (const fmt of ['feed', 'story']) {
  const lista = MOLDURAS[fmt], primeiro = 'fina';
  MODELOS.push({
    id: fmt === 'feed' ? 'g01' : 's16', nome: fmt === 'feed' ? 'Foto com moldura' : 'Story · Foto com moldura',
    formato: fmt, serie: 'grade',
    campos: ['moldura', 'foto', 'posFoto', 'fundo'],
    padrao: { moldura: primeiro, fundo: 'cal' },
    molduras: Object.fromEntries(Object.entries(lista).map(([k, v]) => [k, v.nome])),
    fundos: FUNDOS_MOLDURA,
    render(d) {
      const { w, h } = FORMATO[fmt], [x0, y0, x1, y1] = (lista[d.moldura] || lista[primeiro]).r;
      return tela(fmt, d.fundo, foto(d.foto, w * x0, h * y0, w * (x1 - x0), h * (y1 - y0), d.posFoto));
    },
  });
}

/* --------------------------- Foto + selo (monograma) --------------------------- */
const CANTOS = { 'inf-dir': 'Embaixo à direita', 'inf-esq': 'Embaixo à esquerda', 'sup-dir': 'Em cima à direita', 'sup-esq': 'Em cima à esquerda' };
function renderSelo(fmt, d) {
  const { w, h, m } = FORMATO[fmt], alt = fmt === 'story' ? 150 : 120, lw = larguraSelo(alt);
  const topo = fmt === 'story' ? 220 : m, base = fmt === 'story' ? h - 280 - alt : h - m - alt;
  const x = d.canto.endsWith('dir') ? w - m - lw : m, y = d.canto.startsWith('sup') ? topo : base;
  const lado = d.canto.startsWith('sup') ? 'topo' : 'base';
  return tela(fmt, 'pilao', foto(d.foto, 0, 0, w, h, d.posFoto) + sombra(lado, fmt === 'story' ? 560 : 380, 0.32) + seloMono(x, y, alt, d.corSimbolo));
}
MODELOS.push(
  {
    id: 'f17', nome: 'Foto + selo', formato: 'feed', serie: 'foto',
    campos: ['foto', 'posFoto', 'canto', 'corSimbolo'],
    padrao: { canto: 'inf-dir', corSimbolo: 'cal' },
    cantos: CANTOS,
    render: d => renderSelo('feed', d),
  },
  {
    id: 's14', nome: 'Story · Foto + selo', formato: 'story', serie: 'foto',
    campos: ['foto', 'posFoto', 'canto', 'corSimbolo'],
    padrao: { canto: 'inf-dir', corSimbolo: 'cal' },
    cantos: CANTOS,
    render: d => renderSelo('story', d),
  },
  {
    // Capa para os destaques do perfil: o Instagram mostra só um círculo no centro
    id: 's15', nome: 'Story · Capa de destaque', formato: 'story', serie: 'destaque',
    campos: ['estilo', 'fundo'],
    padrao: { estilo: 'cor', fundo: 'laterita' },
    estilos: { cor: 'Cor lisa', estratos: 'Estratos', linhas: 'Linhas' },
    render(d) {
      const { w, h } = FORMATO.story, alt = 460, lw = larguraSelo(alt), par = PAR[d.fundo];
      let fundoHtml = '', cor = par.simbolo === 'cal' || par.texto === 'cal' ? 'cal' : 'pilao';
      if (d.estilo === 'estratos') { fundoHtml = padrao(0, 0, w, h, PADROES.estratos, { zoom: 2.4, pos: '40% 45%' }); cor = 'cal'; }
      if (d.estilo === 'linhas') fundoHtml = padrao(0, 0, w, h, d.fundo === 'pilao' ? PADROES['traco-cal'] : PADROES['traco-pilao'], { zoom: 2.2, pos: '30% 50%' });
      const disco = d.estilo === 'estratos' ? `<div class="blk" style="left:${(w - 640) / 2}px;top:${(h - 640) / 2}px;width:640px;height:640px;border-radius:50%;background:${COR.pilao}"></div>` : '';
      return tela('story', d.fundo, fundoHtml + disco + seloMono((w - lw) / 2, (h - alt) / 2, alt, cor));
    },
  },
);

/* Assinatura G · T ou monograma: todo modelo que desenha o G · T compacto
   ganha a opção "Assinatura". MARCA vale só enquanto a peça é desenhada. */
function aplicarAssinatura() {
  for (const m of MODELOS) {
    if (m._assinatura) continue;
    m._assinatura = true;
    const original = m.render;
    m.render = function (d) {
      const antes = MARCA;
      MARCA = d && d.marca === 'mono' ? 'mono' : 'gt';
      try { return original.call(this, d); } finally { MARCA = antes; }
    };
    let usa = false;
    try { usa = m.render({ ...m.padrao, marca: 'mono', simbolo: 'completo' }).includes('pc mono'); } catch { usa = false; }
    if (usa && !m.campos.includes('marca') && m.serie !== 'destaque' && !['f17', 's14'].includes(m.id)) {
      const i = m.campos.indexOf('fundo');
      m.campos = i >= 0 ? [...m.campos.slice(0, i), 'marca', ...m.campos.slice(i)] : [...m.campos, 'marca'];
      m.padrao = { marca: 'gt', ...m.padrao };
    }
  }
}
aplicarAssinatura();
// no "Foto + G · T" a assinatura só muda na posição Completo (G · T compacto)
for (const id of ['f01', 's01']) {
  const m = MODELOS.find(x => x.id === id);
  if (m && !m.campos.includes('marca')) { m.campos = [...m.campos, 'marca']; m.padrao = { marca: 'gt', ...m.padrao }; }
}
