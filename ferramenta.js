/* =====================================================================
   GOYA TERRA · Estúdio de posts
   Três abas: Post (feed 4:5), Story (9:16) e Carrossel.
   Fluxo: foto → modelo → personalizar → baixar.
   Tudo roda no navegador: as fotos não saem do aparelho.
   ===================================================================== */

/* -------------------------- Campos editáveis -------------------------- */
const CAMPO = {
  titulo:     { rot: 'Título', tipo: 'area' },
  subtitulo:  { rot: 'Subtítulo' },
  texto:      { rot: 'Texto', tipo: 'area' },
  texto2:     { rot: 'Texto do 2º slide', tipo: 'area' },
  legenda:    { rot: 'Legenda pequena', tipo: 'area', dica: 'Escreva "-" para não mostrar.' },
  chamada:    { rot: 'Chamada' },
  autor:      { rot: 'Autor' },
  local:      { rot: 'Local' },
  ano:        { rot: 'Ano' },
  area:       { rot: 'Área' },
  tecnica:    { rot: 'Técnica' },
  fase:       { rot: 'Fase' },
  categoria:  { rot: 'Categoria', tipo: 'area' },
  contador:   { rot: 'Contador (ex.: 01 / 08)' },
  rodape1:    { rot: 'Rodapé à esquerda' },
  rodape2:    { rot: 'Rodapé à direita' },
  fundo:      { rot: 'Cor de fundo', tipo: 'cor', op: ['cal', 'pilao', 'laterita', 'saibro', 'cerne'] },
  corSimbolo: { rot: 'Cor do símbolo', tipo: 'cor', op: ['cal', 'pilao', 'saibro'] },
  simbolo:    { rot: 'Posição do G · T', tipo: 'visual', op: () => LAYOUTS },
  arranjo:    { rot: 'Composição', tipo: 'visual', op: m => m.arranjos },
  moldura:    { rot: 'Moldura', tipo: 'visual', op: m => m.molduras },
  marca:      { rot: 'Assinatura', tipo: 'visual', op: () => ({ gt: 'G · T', mono: 'Monograma' }) },
  canto:      { rot: 'Posição do selo', tipo: 'visual', op: m => m.cantos },
  estilo:     { rot: 'Estilo', tipo: 'visual', op: m => m.estilos },
  composicao: { rot: 'Composição', tipo: 'visual', op: () => Object.fromEntries(Object.entries(COMPOSICOES).map(([k, v]) => [k, v.nome.replace('Foto ', '')])) },
  letra:      { rot: 'Letra', tipo: 'visual', op: () => ({ G: 'G', T: 'T', ponto: 'Ponto', diagonal: 'Diagonal' }) },
  lado:       { rot: 'Lado', tipo: 'visual', op: () => ({ esquerda: 'Esquerda', direita: 'Direita' }) },
  parte:      { rot: 'Parte do carrossel contínuo', tipo: 'visual', op: () => ({ 1: 'Slide 1', 2: 'Slide 2' }) },
};
const NOME_COR = { cal: 'Cal', branco: 'Branco', pilao: 'Pilão', laterita: 'Laterita', saibro: 'Saibro', cerne: 'Cerne' };
const NOME_FOTO = ['Foto', '2ª foto', '3ª foto', '4ª foto'];

// Categorias da lista de modelos (pelo id do modelo original)
const CATEGORIAS = [
  ['foto', 'Só fotos', ['f00', 's00', 'g01', 's16', 'g02', 'g03', 'g04', 'f17', 's14']],
  ['gt', 'Foto + símbolo', ['f01', 's01', 'm01', 's08', 'f02', 'f09']],
  ['fototexto', 'Foto + texto', ['f06', 'f08', 'f10', 'f12', 'm05', 'm06', 'm07', 's02', 's03', 's06']],
  ['texto', 'Texto', ['f05', 'm03', 's05']],
  ['logo', 'Com logotipo', ['f03', 'f04', 'f07', 'm08', 's07']],
  ['aviso', 'Avisos', ['f11', 's12']],
];
const categoriaDe = m => (CATEGORIAS.find(c => c[2].includes(m.variacaoDe || m.id)) || [])[0];

/* -------------------------------- Estado -------------------------------- */
const E = {
  modo: 'feed',
  modelo: { feed: 'f00', story: 's00' },
  versaoEscolhida: {},   // última versão usada de cada modelo
  chip: 'todos',
  fotos: { foto: '', foto2: '', foto3: '', foto4: '' },
  dados: {},
  fotoAtiva: 'posFoto',
  grade: false,          // mostrar como fica na grade do perfil
  // carrossel
  banco: [], estrutura: 'projeto', carrosseis: {}, sel: 0, numerar: true,
};
const ehCarrossel = () => E.modo === 'carrossel';
const slides = () => (E.carrosseis[E.estrutura] ||= novoCarrossel(E.estrutura));
const modeloPorId = id => MODELOS.find(m => m.id === id);
const posicao = m => MODELOS.findIndex(x => x.id === (m.variacaoDe || m.id)) + (m.variacaoDe ? 0.5 : 0);

const modelosDoFormato = fmt => MODELOS
  .filter(m => m.formato === fmt && !m.soCarrossel && m.id !== 'm04' && categoriaDe(m) && !ehVersaoSecundaria(m))
  .sort((a, b) => {
    const ca = CATEGORIAS.findIndex(c => c[0] === categoriaDe(a)), cb = CATEGORIAS.findIndex(c => c[0] === categoriaDe(b));
    // dentro da categoria, vale a ordem da lista em CATEGORIAS
    const ordem = m => { const c = CATEGORIAS.find(c => c[0] === categoriaDe(m)); const i = c ? c[2].indexOf(m.variacaoDe || m.id) : -1; return i < 0 ? 99 : i; };
    return (ca - cb) || (ordem(a) - ordem(b)) || (posicao(a) - posicao(b));
  });

/* Versões: modelos que são o mesmo layout com outra disposição aparecem como UM
   item na lista; a versão se escolhe no "Personalize". Os textos são compartilhados. */
const GRUPOS_EXTRA = [['c06', 'c07'], ['c13', 'c15', 'c14'], ['c16', 'c17'], ['c02', 'c19'], ['c05', 'c20']];
function versoesDe(id) {
  const extra = GRUPOS_EXTRA.find(g => g.includes(id));
  if (extra) return extra;
  const base = modeloPorId(id)?.variacaoDe || id;
  const vs = MODELOS.filter(x => x.variacaoDe === base).map(x => x.id);
  return vs.length ? [base, ...vs] : [id];
}
const chaveDados = id => versoesDe(id)[0];
const ehVersaoSecundaria = m => versoesDe(m.id)[0] !== m.id;
function nomeVersao(id) {
  const m = modeloPorId(id);
  if (m.variacaoDe) return m.nome.split(' · ').pop().replace(/^./, c => c.toUpperCase());
  if (GRUPOS_EXTRA.some(g => g.includes(id))) return m.nome.replace(/^Capa · /, '');
  return 'Padrão';
}


/* Para que serve cada modelo (aparece no Personalize e ao passar o mouse) */
const PARA_QUE = {
  f00: 'A foto inteira, sem nada por cima. Deve ser a maioria dos posts.',
  s00: 'A foto inteira, sem nada por cima.',
  g01: 'Uma foto com moldura. Dá respiro e deixa o feed elegante.',
  s16: 'Uma foto com moldura, com respiro em volta.',
  g02: 'Duas fotos do mesmo projeto, sem marca.',
  g03: 'Três fotos do mesmo projeto, sem marca.',
  g04: 'Quatro fotos do mesmo projeto, sem marca.',
  f01: 'Foto inteira com o G · T. Assinatura forte: use com moderação.',
  s01: 'Foto inteira com o G · T.',
  f17: 'Foto inteira com o monograma pequeno num canto. Assinatura discreta.',
  s14: 'Foto inteira com o monograma pequeno num canto.',
  m01: 'Foto num canto e o G · T distribuído. Visual de revista.',
  s08: 'Foto num canto e o G · T distribuído.',
  f02: 'Foto deslocada na moldura, com o G · T ao lado.',
  f09: 'Duas fotos com o G · T no espaço livre.',
  f06: 'Cor da marca, uma foto e uma frase curta.',
  f08: 'Capa para apresentar um projeto: nome, local e ano.',
  f10: 'Um texto curto sobre a obra, com foto de apoio.',
  f12: 'Foto inteira com o nome e o local do projeto.',
  m05: 'Para chamadas: vaga, evento, novidade.',
  m06: 'Anuncia um projeto novo, com foto e informações.',
  m07: 'Título forte, foto e uma frase de efeito.',
  s02: 'Foto com o nome do projeto, em moldura.',
  s03: 'Avisa que tem post novo no feed.',
  s06: 'Ficha rápida de um projeto, com foto.',
  f05: 'Uma pergunta ou frase em destaque, sem foto.',
  m03: 'Texto mais longo, para explicar algo com calma.',
  s05: 'Para abrir a caixa de perguntas nos stories.',
  f03: 'Foto com a assinatura completa: logotipo e contatos.',
  f04: 'Foto com o logotipo grande. Boa para apresentar o escritório.',
  f07: 'Os dados do projeto: local, ano, área, técnica.',
  m08: 'Apresentação do escritório, com logotipo.',
  s07: 'Capa com o logotipo sobre a foto.',
  f11: 'Avisos importantes, com o padrão de estratos.',
  s12: 'Avisos importantes, com o padrão de estratos.',
};
const paraQue = m => PARA_QUE[m.variacaoDe || m.id] || PARA_QUE[chaveDados(m.id)] || '';

// cheio = miniaturas dos modelos: repete a 1ª foto nos espaços vazios só para ilustrar.
// Na prévia e no arquivo final, espaço sem foto fica vazio (e o download avisa).
function dadosDoPost(m, cheio = false) {
  const F = E.fotos, r = f => cheio ? (f || F.foto2 || F.foto) : f;
  const d = { ...m.padrao, ...(E.dados[chaveDados(m.id)] || {}), foto: F.foto, foto2: r(F.foto2),
    foto3: r(F.foto3), foto4: r(F.foto4) };
  if (d.legenda === '-') d.legenda = ' ';
  return d;
}

// O que está sendo editado agora: o post/story ou o slide selecionado
function alvo() {
  if (ehCarrossel()) {
    const ss = slides(), s = ss[E.sel], m = modeloPorId(s.tipo);
    return { m, d: { ...dadosDoSlide(s, E.banco, E.sel, ss.length), numerar: E.numerar }, loja: s.dados, slide: s };
  }
  const m = modeloPorId(E.modelo[E.modo]);
  return { m, d: dadosDoPost(m), loja: (E.dados[chaveDados(m.id)] ||= {}) };
}

/* ------------------------------ Utilidades ------------------------------ */
const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, html = '') => Object.assign(document.createElement(tag), attrs, html ? { innerHTML: html } : {});
const fmtDe = q => (q.querySelector('.tela')?.classList.contains('story') ? 'story' : 'feed');
function encaixar(q) {
  const t = q.querySelector('.tela');
  if (t) t.style.transform = `scale(${q.clientWidth / FORMATO[fmtDe(q)].w})`;
}
const quadro = (fmt, html) => `<div class="quadro" aria-hidden="true" style="aspect-ratio:${FORMATO[fmt].w}/${FORMATO[fmt].h}">${html}</div>`;
const encaixarTodos = raiz => requestAnimationFrame(() => raiz.querySelectorAll('.quadro').forEach(encaixar));
const timers = {};
const depois = (k, fn, ms = 250) => { clearTimeout(timers[k]); timers[k] = setTimeout(fn, ms); };

function avisar(txt) {
  const t = $('#aviso');
  t.textContent = txt; t.classList.add('visivel');
  depois('toast', () => t.classList.remove('visivel'), 3200);
}

// Mensagem clara quando a foto não abre (o mais comum: HEIC do iPhone no computador)
function motivoFoto(arquivo) {
  const nome = (arquivo?.name || '').toLowerCase(), tipo = arquivo?.type || '';
  if (/heic|heif/.test(tipo) || /\.(heic|heif)$/.test(nome))
    return 'Fotos em HEIC (padrão do iPhone) não abrem no navegador do computador. Exporte como JPG ou use a ferramenta pelo celular.';
  return 'Não consegui abrir esta foto. Tente outra, em JPG ou PNG.';
}

async function carregarFoto(arquivo) {
  const bmp = await createImageBitmap(arquivo);
  // guarda a foto em alta (até 4000 px) para o zoom e a saída em 1440 continuarem nítidos
  const max = 4000, s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = el('canvas', { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.95));
  return URL.createObjectURL(blob);
}

/* ======================== POST E STORY: MODELOS ======================== */
function desenharChips() {
  const box = $('#chips');
  box.innerHTML = '';
  const lista = modelosDoFormato(E.modo);
  const chips = [['todos', 'Todos'], ...CATEGORIAS.map(c => [c[0], c[1]])]
    .filter(([k]) => k === 'todos' || lista.some(m => categoriaDe(m) === k));
  for (const [k, nome] of chips) {
    const b = el('button', { type: 'button', className: 'chip', role: 'tab', textContent: nome });
    b.setAttribute('aria-selected', E.chip === k);
    b.onclick = () => { E.chip = k; desenharChips(); desenharModelos(); marcarModeloAtivo(); };
    box.appendChild(b);
  }
}

function desenharModelos() {
  const grade = $('#modelos');
  grade.innerHTML = '';
  grade.dataset.formato = E.modo;
  const lista = modelosDoFormato(E.modo).filter(m => E.chip === 'todos' || categoriaDe(m) === E.chip);
  let ultima = null;
  for (const m of lista) {
    const cat = categoriaDe(m);
    if (E.chip === 'todos' && cat !== ultima) {
      grade.appendChild(el('h3', { className: 'grupo' }, CATEGORIAS.find(c => c[0] === cat)[1]));
      ultima = cat;
    }
    const versao = modeloPorId(E.versaoEscolhida[m.id] || m.id);
    const nv = versoesDe(m.id).length;
    const b = el('button', { type: 'button', className: 'mini' });
    b.dataset.id = m.id;
    b.title = paraQue(m);
    b.innerHTML = quadro(m.formato, versao.render(dadosDoPost(versao, true))) + `<span>${m.nome.replace('Story · ', '')}${nv > 1 ? ` <em>${nv} versões</em>` : ''}</span>`;
    b.onclick = () => { E.modelo[E.modo] = E.versaoEscolhida[m.id] || m.id; E.fotoAtiva = 'posFoto'; marcarModeloAtivo(); desenharTudo(); };
    grade.appendChild(b);
  }
  encaixarTodos(grade);
}
function marcarModeloAtivo() {
  const base = chaveDados(E.modelo[E.modo]);
  document.querySelectorAll('#modelos .mini').forEach(b => b.classList.toggle('ativo', b.dataset.id === base));
}
function atualizarMiniaturaPost() {
  const m = modeloPorId(E.modelo[E.modo]), b = $(`#modelos .mini[data-id="${chaveDados(m.id)}"]`);
  if (!b) return;
  const q = b.querySelector('.quadro');
  q.innerHTML = m.render(dadosDoPost(m, true)); encaixar(q);
}

/* ============================== CARROSSEL ============================== */
function desenharBanco() {
  const b = $('#banco');
  b.innerHTML = '';
  E.banco.forEach((url, i) => {
    const f = el('div', { className: 'foto-banco' });
    f.style.backgroundImage = `url(${url})`;
    f.innerHTML = `<span>${i + 1}</span><button type="button" title="Tirar esta foto" aria-label="Tirar a foto ${i + 1}">×</button>`;
    f.querySelector('button').onclick = () => removerDoBanco(i);
    b.appendChild(f);
  });
  b.hidden = !E.banco.length;
}

function removerDoBanco(i) {
  URL.revokeObjectURL(E.banco[i]);
  E.banco.splice(i, 1);
  for (const lista of Object.values(E.carrosseis))
    for (const s of lista) s.fotos = s.fotos.map(k => (k == null ? null : k === i ? null : k > i ? k - 1 : k));
  preencherFotosVazias();
  desenharBanco(); desenharTudo();
}

// Coloca fotos nos espaços vazios, seguindo a ordem do banco
function preencherFotosVazias() {
  const n = E.banco.length;
  for (const lista of Object.values(E.carrosseis)) {
    const usadas = new Set(lista.flatMap(s => s.fotos).filter(k => k != null));
    let k = 0;
    const proxima = () => {
      for (let t = 0; t < n; t++) { const c = (k + t) % n; if (!usadas.has(c)) { k = c + 1; usadas.add(c); return c; } }
      const c = k % n; k++; return c;
    };
    lista.forEach((s, i) => {
      if (s.tipo === 'm04' && s.dados.parte == 2 && lista[i - 1]?.tipo === 'm04') { s.fotos = [...lista[i - 1].fotos]; return; }
      ajustarFotosDoSlide(s, 0);
      // espaço vazio ou foto repetida no mesmo slide recebe uma foto ainda não usada
      const vistas = new Set();
      s.fotos = s.fotos.map(f => {
        if (f == null && n) f = proxima();
        else if (f != null && vistas.has(f) && usadas.size < n) f = proxima();
        if (f != null) vistas.add(f);
        return f;
      });
    });
  }
}

function desenharEstruturas() {
  const box = $('#estruturas');
  box.innerHTML = '';
  for (const e of ESTRUTURAS) {
    const b = el('button', { type: 'button', className: 'estrutura' + (e.id === E.estrutura ? ' ativo' : '') });
    b.innerHTML = `<b>${e.nome}</b><span>${e.descricao}</span><small>${e.slides.length} slides</small>`;
    b.onclick = () => { E.estrutura = e.id; E.sel = 0; slides(); preencherFotosVazias(); desenharEstruturas(); desenharTudo(); };
    box.appendChild(b);
  }
}

const htmlSlide = i => {
  const ss = slides(), m = modeloPorId(ss[i].tipo);
  return m.render({ ...dadosDoSlide(ss[i], E.banco, i, ss.length), numerar: E.numerar });
};

function desenharFita() {
  const fita = $('#fita'), ss = slides();
  fita.innerHTML = '';
  ss.forEach((s, i) => {
    const b = el('button', { type: 'button', className: 'mini-slide' + (i === E.sel ? ' ativo' : ''), title: `Editar o slide ${i + 1}` });
    const html = htmlSlide(i), ok = verificarPeca(html).ok;
    if (!ok) { b.classList.add('com-problema'); b.title = `O slide ${i + 1} tem texto fora do espaço`; }
    b.innerHTML = quadro('feed', html) + `<span>${pad2(i + 1)}</span>`;
    b.dataset.i = i;
    b.onclick = () => { if (fitaArrastou) return; E.sel = i; E.fotoAtiva = 'posFoto'; desenharTudo(); };
    fita.appendChild(b);
  });
  const mais = el('button', { type: 'button', className: 'mini-slide novo', title: 'Adicionar um slide depois deste' }, '<span class="mais">+</span><span>Adicionar</span>');
  mais.onclick = () => {
    ss.splice(E.sel + 1, 0, { tipo: 'f00', dados: {}, fotos: [] }); E.sel++;
    preencherFotosVazias(); desenharTudo(); abrirJanelaLayout();
  };
  fita.appendChild(mais);
  const a = analisarMarcas();
  [...fita.querySelectorAll('.mini-slide:not(.novo)')].forEach((b, i) => {
    if (a.marcas[i]) b.dataset.marca = a.marcas[i] === 'logo' ? 'Logo' : 'G · T';
    if (a.juntos.includes(i) || a.juntos.includes(i - 1)) b.classList.add('marca-junta');
  });
  desenharAvisoMarcas(a);
  encaixarTodos(fita);
  requestAnimationFrame(() => fita.querySelector('.ativo')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }));
}

/* Segurar e arrastar um slide da fita para mudar a ordem.
   Mouse: começa a arrastar ao mover. Toque: segurar ~0,3 s e arrastar
   (um deslize rápido continua rolando a fita). A numeração se refaz sozinha. */
let fitaArrastou = false;
function ativarArrastoFita() {
  const fita = $('#fita');
  let st = null;
  const botoes = () => [...fita.querySelectorAll('.mini-slide:not(.novo)')];

  function iniciar() {
    st.ativo = true;
    try { fita.setPointerCapture(st.id); } catch {}
    const r = st.b.getBoundingClientRect();
    st.dx = st.x0 - r.left; st.dy = st.y0 - r.top;
    st.fantasma = st.b.cloneNode(true);
    st.fantasma.classList.add('fantasma');
    Object.assign(st.fantasma.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    document.body.appendChild(st.fantasma);
    encaixarTodos(st.fantasma);
    st.b.classList.add('arrastado');
    fita.classList.add('reordenando');
    navigator.vibrate?.(12);
  }
  function mover(x, y) {
    st.fantasma.style.left = (x - st.dx) + 'px';
    st.fantasma.style.top = (y - st.dy) + 'px';
    // posição de destino: antes do primeiro slide cujo centro está à direita do ponteiro
    const outros = botoes().filter(b => b !== st.b);
    const ref = outros.find(b => { const r = b.getBoundingClientRect(); return x < r.left + r.width / 2; }) || fita.querySelector('.mini-slide.novo');
    if (ref !== st.b.nextSibling) fita.insertBefore(st.b, ref);
    // rolagem automática perto das bordas
    const f = fita.getBoundingClientRect();
    if (x < f.left + 40) fita.scrollLeft -= 14; else if (x > f.right - 40) fita.scrollLeft += 14;
  }
  function terminar() {
    clearTimeout(st?.timer);
    if (st?.ativo) {
      const ss = slides(), selecionado = ss[E.sel], movido = ss[st.i];
      const novaOrdem = botoes().map(b => ss[+b.dataset.i]);
      ss.splice(0, ss.length, ...novaOrdem);
      E.sel = ss.indexOf(selecionado);
      st.fantasma.remove();
      fita.classList.remove('reordenando');
      const para = ss.indexOf(movido);
      fitaArrastou = true; setTimeout(() => { fitaArrastou = false; }, 50);
      desenharTudo();
      if (para !== st.i) avisar(`Slide movido para a posição ${pad2(para + 1)}.`);
    }
    st = null;
  }

  fita.addEventListener('pointerdown', ev => {
    const b = ev.target.closest('.mini-slide:not(.novo)');
    if (!b || ev.button > 0) return;
    st = { b, i: +b.dataset.i, x0: ev.clientX, y0: ev.clientY, id: ev.pointerId, ativo: false, toque: ev.pointerType !== 'mouse' };
    if (st.toque) st.timer = setTimeout(() => st && !st.ativo && iniciar(), 300);
  });
  fita.addEventListener('pointermove', ev => {
    if (!st) return;
    const dist = Math.hypot(ev.clientX - st.x0, ev.clientY - st.y0);
    if (!st.ativo) {
      if (st.toque) { if (dist > 10) { clearTimeout(st.timer); st = null; } return; }   // deslize = rolar a fita
      if (dist > 6) iniciar(); else return;
    }
    ev.preventDefault();
    mover(ev.clientX, ev.clientY);
  });
  fita.addEventListener('pointerup', terminar);
  fita.addEventListener('pointercancel', () => { if (st?.ativo) terminar(); else { clearTimeout(st?.timer); st = null; } });
  // no toque, depois de segurar, a fita não deve rolar enquanto arrasta
  fita.addEventListener('touchmove', ev => { if (st?.ativo) ev.preventDefault(); }, { passive: false });
  fita.addEventListener('contextmenu', ev => { if (st) ev.preventDefault(); });
}

/* Marca demais no carrossel (G · T ou logotipo) cansa e perde força.
   Aviso quando passa de ~1/3 dos slides ou quando dois slides com marca ficam
   lado a lado. As duas partes do carrossel contínuo contam como uma só. */
function marcaDoHtml(html) {
  if (/class="logo"/.test(html) || /GOYA TERRA/.test(html)) return 'logo';
  if (/class="pc[ "]/.test(html)) return 'gt';
  return null;
}
function analisarMarcas() {
  const ss = slides(), marcas = ss.map((_, i) => marcaDoHtml(htmlSlide(i)));
  const par = i => ss[i]?.tipo === 'm04' && ss[i + 1]?.tipo === 'm04';
  const juntos = [];
  marcas.forEach((mk, i) => { if (mk && marcas[i + 1] && !par(i)) juntos.push(i); });
  const total = marcas.filter(Boolean).length - marcas.filter((mk, i) => mk && par(i)).length;
  const limite = Math.max(2, Math.round(ss.length / 3));
  return { marcas, juntos, total, limite, excesso: total > limite };
}
function desenharAvisoMarcas(a) {
  let box = $('#aviso-marcas');
  if (!box) { box = el('div', { id: 'aviso-marcas', className: 'aviso-marcas' }); $('.fita-wrap').prepend(box); }
  const frases = [];
  if (a.excesso) frases.push(`${a.total} de ${a.marcas.length} slides têm G · T ou logotipo. O ideal é até ${a.limite}.`);
  if (a.juntos.length) frases.push(`Slides com marca lado a lado: ${a.juntos.map(i => `${pad2(i + 1)} e ${pad2(i + 2)}`).join(', ')}.`);
  box.hidden = !frases.length;
  box.innerHTML = frases.length ? `<b>Atenção à marca</b> ${frases.join(' ')} Fica mais elegante intercalar com slides só de foto ou de texto.` : '';
}

function atualizarSlideNaFita() {
  const b = $('#fita').children[E.sel];
  if (!b) return;
  const q = b.querySelector('.quadro');
  q.innerHTML = htmlSlide(E.sel); encaixar(q);
}

function desenharAcoesSlide() {
  const box = $('#acoes-slide'), ss = slides(), i = E.sel;
  box.innerHTML = '';
  const bt = (txt, titulo, fn, off = false) => {
    const b = el('button', { type: 'button', className: 'secundario', title: titulo, disabled: off }, txt);
    b.onclick = fn; box.appendChild(b);
  };
  bt('← Mover', 'Mover para a esquerda', () => { [ss[i - 1], ss[i]] = [ss[i], ss[i - 1]]; E.sel--; desenharTudo(); }, i === 0);
  bt('Mover →', 'Mover para a direita', () => { [ss[i + 1], ss[i]] = [ss[i], ss[i + 1]]; E.sel++; desenharTudo(); }, i === ss.length - 1);
  bt('Duplicar', 'Duplicar este slide', () => { ss.splice(i + 1, 0, JSON.parse(JSON.stringify(ss[i]))); E.sel++; desenharTudo(); avisar('Slide duplicado.'); });
  bt('Excluir', 'Excluir este slide', () => {
    const removido = ss.splice(i, 1)[0]; const pos = i;
    E.sel = Math.max(0, i - 1); desenharTudo();
    mostrarDesfazer('Slide excluído.', () => { ss.splice(pos, 0, removido); E.sel = pos; desenharTudo(); });
  }, ss.length === 1);
}

function mostrarDesfazer(txt, fn) {
  const t = $('#aviso');
  t.innerHTML = `${txt} <button type="button">Desfazer</button>`;
  t.querySelector('button').onclick = () => { fn(); t.classList.remove('visivel'); };
  t.classList.add('visivel');
  depois('toast', () => t.classList.remove('visivel'), 5000);
}

/* Janela para trocar o layout de um slide */
function abrirJanelaLayout() {
  const j = $('#janela-layout'), box = $('#janela-conteudo'), ss = slides(), s = ss[E.sel];
  box.innerHTML = '';
  const grupos = [
    ['Foto e texto', MODELOS.filter(x => x.soCarrossel)],
    ['Só fotos (grade, sem marca)', MODELOS.filter(x => x.serie === 'grade')],
    ['Foto + G · T e série modular', MODELOS.filter(x => x.formato === 'feed' && (x.serie === 'modular' || x.id === 'f01' || x.id === 'f02' || x.id === 'f09'))],
    ['Outros modelos do feed', MODELOS.filter(x => x.formato === 'feed' && !x.soCarrossel && x.serie !== 'modular' && x.serie !== 'grade' && !['f01', 'f02', 'f09'].includes(x.id))],
  ];
  for (const [nome, lista] of grupos) {
    box.appendChild(el('h3', { className: 'grupo' }, nome));
    const g = el('div', { className: 'grade-layouts' });
    for (const m of lista.filter(x => !ehVersaoSecundaria(x))) {
      const prova = { ...s, tipo: m.id, fotos: [...(s.fotos || [])] };
      ajustarFotosDoSlide(prova, E.banco.length, s.fotos?.[0] ?? 0);
      const d = { ...dadosDoSlide({ ...prova, dados: {} }, E.banco, E.sel, ss.length), numerar: E.numerar };
      const nv = versoesDe(m.id).length;
      const b = el('button', { type: 'button', className: 'mini' + (versoesDe(m.id).includes(s.tipo) ? ' ativo' : '') });
      b.innerHTML = quadro('feed', m.render(d)) + `<span>${m.nome}${nv > 1 ? ` <em>${nv} versões</em>` : ''}</span>`;
      b.onclick = () => { trocarLayout(m.id); j.close(); };
      g.appendChild(b);
    }
    box.appendChild(g);
  }
  j.showModal();
  encaixarTodos(box);
}

function trocarLayout(id) {
  const s = slides()[E.sel], mm = modeloPorId(id);
  s.tipo = id;
  for (const k of Object.keys(s.dados)) if (!mm.campos.includes(k) && !k.startsWith('posFoto')) delete s.dados[k];
  ajustarFotosDoSlide(s, E.banco.length, s.fotos[0] ?? 0);
  let cortou = false;
  for (const k of Object.keys(s.dados)) {
    if (!CAMPO[k] || ['cor', 'visual'].includes(CAMPO[k].tipo)) continue;   // só textos
    const ss = slides(), d = dadosDoSlide(s, E.banco, E.sel, ss.length);
    if (!cabe(mm, d)) { s.dados[k] = cortarParaCaber(mm, d, k, String(s.dados[k])); cortou = true; }
  }
  desenharTudo();
  if (cortou) avisar('Parte do texto não cabia neste layout e foi encurtada.');
}

/* ================================ PRÉVIA ================================ */
function desenharPrevia() {
  const { m, d } = alvo(), area = $('#previa');
  area.className = 'previa ' + m.formato;
  area.innerHTML = quadro(m.formato, m.render(d));
  encaixarTodos(area);

  const temFoto = ehCarrossel() ? E.banco.length > 0 : !!E.fotos.foto;
  const usaFoto = SLOTS_FOTO.some(f => m.campos.includes(f));
  $('#vazio').hidden = temFoto || (!ehCarrossel() && !usaFoto);
  $('#barra-foto').hidden = !temFoto || !usaFoto;
  $('#dica').hidden = !temFoto || !usaFoto;
  $('#zoom').value = lerPos(E.fotoAtiva).z;

  // grade do perfil (só para formato de feed)
  const gradeOk = m.formato === 'feed' && (!ehCarrossel() || E.sel === 0);   // no carrossel, só a capa vai para a grade
  // sem foto ainda, a grade não tem o que mostrar (e brigava com o aviso "Comece pela foto")
  $('#alternar-grade').hidden = !gradeOk || !$('#vazio').hidden;
  const mostrar = gradeOk && E.grade && $('#vazio').hidden;
  area.classList.toggle('com-grade', mostrar);
  $('.area-previa').classList.toggle('lado-a-lado', mostrar);
  $('#grade-perfil').hidden = !mostrar;
  if (mostrar) desenharGradePerfil();
  const t = tamanhoSaida(ehCarrossel() ? 'feed' : m.formato);
  $('#medida').textContent = (ehCarrossel() ? `${slides().length} imagens · ` : '') + `${t.w} × ${t.h} px · alta qualidade`;
}

/* O Instagram mostra o perfil em 3:4: o post 4:5 perde um pouco das laterais.
   A primeira casa é o post atual (no carrossel, a capa); as outras são só referência. */
function desenharGradePerfil() {
  const box = $('#perfil-celulas');
  const html = ehCarrossel() ? htmlSlide(0) : alvo().m.render(alvo().d);
  const outras = ehCarrossel() ? E.banco.slice(1, 6) : [];
  let celulas = `<div class="cel atual">${quadro('feed', html)}</div>`;
  for (let i = 0; i < 5; i++) {
    const f = outras[i];
    celulas += f ? `<div class="cel" style="background-image:url(${f})"></div>` : `<div class="cel vazia v${i % 3}"></div>`;
  }
  box.innerHTML = celulas;
  encaixarTodos(box);
}

/* =============================== AJUSTES =============================== */
function opcoesVisuais(m, d, campo, opcoes, valor, aoEscolher) {
  const g = el('div', { className: 'opcoes ' + (m.formato === 'story' ? 'story' : 'feed') + (Object.keys(opcoes).length <= 2 ? ' duas' : '') });
  for (const [k, nome] of Object.entries(opcoes)) {
    const naoCabe = String(k) !== String(valor) && !cabe(m, { ...d, [campo]: k });
    const b = el('button', { type: 'button', className: 'opcao' + (String(k) === String(valor) ? ' ativo' : '') + (naoCabe ? ' nao-cabe' : ''),
      title: naoCabe ? `${nome}: o texto atual não cabe aqui. Encurte o texto para usar.` : nome });
    b.innerHTML = quadro(m.formato, m.render({ ...d, [campo]: k })) + `<span>${nome}</span>`;
    b.onclick = () => naoCabe ? avisar('O texto atual não cabe nesta opção. Encurte o texto para usar.') : aoEscolher(k);
    g.appendChild(b);
  }
  encaixarTodos(g);
  return g;
}

function desenharAjustes() {
  const { m, d, loja, slide } = alvo(), box = $('#ajustes');
  box.innerHTML = '';

  if (ehCarrossel()) {
    $('#titulo-ajustes').textContent = `Slide ${pad2(E.sel + 1)} de ${pad2(slides().length)}`;
    $('#num-ajustes').textContent = '03';
    desenharAcoesSlide();
    const card = el('div', { className: 'layout-atual' });
    card.innerHTML = `${quadro('feed', m.render(d))}<div><small>Layout</small><b>${m.nome}</b>${paraQue(m) ? `<span class="sobre">${paraQue(m)}</span>` : ''}<button type="button" class="secundario">Trocar layout</button></div>`;
    card.querySelector('button').onclick = abrirJanelaLayout;
    box.appendChild(card);
    encaixarTodos(card);
  } else {
    $('#titulo-ajustes').textContent = 'Personalize';
    const base = modeloPorId(chaveDados(m.id));
    const cab = el('div', { className: 'sobre-modelo' });
    cab.innerHTML = `<b>${base.nome.replace('Story · ', '')}</b>${paraQue(m) ? `<span>${paraQue(m)}</span>` : ''}`;
    box.appendChild(cab);
    $('#num-ajustes').textContent = '02';
  }

  // assinatura: uma chave simples (a prévia já mostra a troca)
  const mostraMarca = m.campos.includes('marca') && !('simbolo' in d && d.simbolo !== 'completo');
  if (mostraMarca) {
    const lab = el('label', { className: 'alternar chave-marca' });
    lab.innerHTML = `<input type="checkbox" role="switch" ${d.marca === 'mono' ? 'checked' : ''}><span class="trilho" aria-hidden="true"></span><span>Usar o monograma no lugar do G · T</span>`;
    lab.querySelector('input').onchange = e => { salvar('marca', e.target.checked ? 'mono' : 'gt'); desenharAjustes(); };
    box.appendChild(lab);
  }

  // versão (mesmo modelo, outra disposição)
  const versoes = versoesDe(m.id);
  if (versoes.length > 1) {
    const campo = el('div', { className: 'campo' });
    campo.appendChild(el('span', { className: 'rot' }, 'Versão'));
    const g = el('div', { className: 'opcoes ' + (m.formato === 'story' ? 'story' : 'feed') + (versoes.length <= 2 ? ' duas' : '') });
    for (const id of versoes) {
      const v = modeloPorId(id), dv = ehCarrossel() ? { ...d } : dadosDoPost(v, true);
      const naoCabe = id !== m.id && !cabe(v, dv);
      const b = el('button', { type: 'button', className: 'opcao' + (id === m.id ? ' ativo' : '') + (naoCabe ? ' nao-cabe' : ''), title: nomeVersao(id) });
      b.innerHTML = quadro(v.formato, v.render(dv)) + `<span>${nomeVersao(id)}</span>`;
      b.onclick = () => {
        if (naoCabe) return avisar('O texto atual não cabe nesta versão. Encurte o texto para usar.');
        if (ehCarrossel()) trocarLayout(id);
        else { E.modelo[E.modo] = id; E.versaoEscolhida[chaveDados(id)] = id; atualizarMiniaturaPost(); desenharTudo(); }
      };
      g.appendChild(b);
    }
    encaixarTodos(g);
    campo.appendChild(g);
    box.appendChild(campo);
  }

  // fotos
  const slots = SLOTS_FOTO.filter(f => m.campos.includes(f));
  // no post com mais de uma foto, todas aparecem aqui em ordem (1ª, 2ª, 3ª...)
  if (!ehCarrossel() && slots.length > 1) box.appendChild(el('span', { className: 'rot rot-fotos' }, 'Fotos deste modelo'));
  if (!ehCarrossel() && slots.length > 1) for (const f of slots) {
    const j = f === 'foto' ? 0 : +f.slice(4) - 1, url = E.fotos[f];
    const lab = el('label', { className: 'slot' + (url ? '' : ' sem-foto') });
    lab.dataset.slot = f;
    lab.innerHTML = `<span class="miniatura" style="${url ? `background-image:url(${url})` : ''}"></span>
      <span class="texto"><b>${j === 0 ? '1ª foto' : NOME_FOTO[j]}</b><span>${url ? 'Trocar' : 'Escolher'}</span></span>
      <input type="file" accept="image/*">`;
    lab.querySelector('input').onchange = async e => { await definirFotoPost(f, e.target.files[0]); };
    box.appendChild(lab);
  }
  if (ehCarrossel() && E.banco.length) {
    slots.forEach((f, j) => {
      const campo = el('div', { className: 'campo' });
      campo.appendChild(el('span', { className: 'rot' }, slots.length > 1 ? NOME_FOTO[j] : 'Foto deste slide'));
      const esc = el('div', { className: 'escolher-foto' });
      E.banco.forEach((url, k) => {
        const b = el('button', { type: 'button', className: 'opcao-foto' + (slide.fotos[j] === k ? ' ativo' : ''), title: `Usar a foto ${k + 1}` });
        b.style.backgroundImage = `url(${url})`;
        b.onclick = () => {
          const chave = j === 0 ? 'posFoto' : 'posFoto' + (j + 1);
          slide.fotos[j] = k; delete slide.dados[chave];
          const prox = slides()[E.sel + 1];
          if (slide.tipo === 'm04' && slide.dados.parte != 2 && prox?.tipo === 'm04') prox.fotos = [...slide.fotos];
          desenharTudo();
        };
        esc.appendChild(b);
      });
      campo.appendChild(esc);
      box.appendChild(campo);
    });
  }

  // campos do modelo
  for (const c of m.campos) {
    const def = CAMPO[c];
    if (!def) continue;
    if (c === 'parte' && !ehCarrossel()) continue;
    if (c === 'marca') continue;   // a assinatura é a chave no topo
    const valor = loja[c] ?? m.padrao[c] ?? '';
    const campo = el(def.tipo === 'area' || !def.tipo ? 'label' : 'div', { className: 'campo' });
    campo.appendChild(el('span', { className: 'rot' }, def.rot));
    if (def.tipo === 'cor') {
      const g = el('div', { className: 'cores' });
      g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', def.rot);
      for (const cor of (c === 'fundo' && m.fundos) || def.op) {
        const b = el('button', { type: 'button', className: 'cor' + (valor === cor ? ' ativo' : ''), role: 'radio' });
        b.setAttribute('aria-checked', valor === cor);
        b.innerHTML = `<i style="background:${COR[cor]}"></i><span>${NOME_COR[cor]}</span>`;
        b.onclick = () => { salvar(c, cor); desenharAjustes(); };
        g.appendChild(b);
      }
      campo.appendChild(g);
    } else if (def.tipo === 'visual') {
      campo.appendChild(opcoesVisuais(m, d, c, def.op(m), valor, k => { salvar(c, k); desenharAjustes(); }));
    } else {
      const i = def.tipo === 'area' ? el('textarea', { rows: 3 }) : el('input', { type: 'text' });
      i.value = valor;
      const espaco = el('small', { className: 'espaco' });
      let anterior = String(valor);
      i.oninput = () => {
        const novo = i.value, { m: mm, d: dd } = alvo();
        if (cabe(mm, { ...dd, [c]: novo })) {
          anterior = novo; salvar(c, novo, true);
          campo.classList.remove('no-limite');
        } else if (novo.length - anterior.length > 3) {
          // colou um texto grande: fica só o pedaço que cabe
          const cortado = cortarParaCaber(mm, dd, c, novo);
          i.value = anterior = cortado; salvar(c, cortado, true);
          campo.classList.add('no-limite');
          avisar('O texto colado era maior que o espaço deste modelo. Ficou só o que cabe.');
        } else {
          const pos = Math.max(0, (i.selectionStart ?? novo.length) - (novo.length - anterior.length));
          i.value = anterior; i.setSelectionRange?.(pos, pos);
          campo.classList.add('no-limite');
          avisar('Chegou no limite do espaço deste modelo.');
        }
        depois('espaco-' + c, () => medirEspaco(c, espaco), 350);
      };
      campo.appendChild(i);
      campo.appendChild(espaco);
      requestAnimationFrame(() => medirEspaco(c, espaco));
      if (def.dica) campo.appendChild(el('small', {}, def.dica));
      if ((c === 'titulo' || c === 'texto') && m.soCarrossel) campo.appendChild(el('small', {}, 'Dica: *entre asteriscos* vira destaque em itálico.'));
    }
    box.appendChild(campo);
  }
  const temAjuste = [...box.children].some(c => !c.classList.contains('sobre-modelo'));
  if (!temAjuste) box.appendChild(el('p', { className: 'nada' }, 'Aqui não há nada para preencher. Arraste a foto na prévia para enquadrar e use o zoom acima dela.'));
  $('#restaurar').hidden = !Object.keys(loja).some(k => !k.startsWith('posFoto'));
}

function medirEspaco(campo, alvoEl) {
  if (!alvoEl.isConnected) return;
  const { m, d } = alvo();
  const n = folgaDoCampo(m, d, campo);
  alvoEl.classList.toggle('pouco', n < 15);
  // só aparece quando está perto do limite, para não poluir
  alvoEl.textContent = n >= 40 ? ''
    : n === 0 ? 'Sem espaço para mais texto'
    : `Cabem mais ~${n} caractere${n > 1 ? 's' : ''}`;
}

function salvar(campo, valor, digitando = false) {
  alvo().loja[campo] = valor;
  desenharPrevia();
  const atualizar = ehCarrossel() ? atualizarSlideNaFita : atualizarMiniaturaPost;
  if (digitando) depois('mini', atualizar, 300); else atualizar();
  $('#restaurar').hidden = false;
}

function lerPos(chave) {
  const [p, z] = String(alvo().d[chave] || '50% 50%').split('|');
  const [x, y] = p.split(' ').map(parseFloat);
  return { x: isNaN(x) ? 50 : x, y: isNaN(y) ? 50 : y, z: parseFloat(z) || 1 };
}
function definirPos(chave, xy, zoom) {
  const a = lerPos(chave);
  const x = xy ? xy.x : a.x, y = xy ? xy.y : a.y, z = zoom ?? a.z;
  const lim = v => Math.max(0, Math.min(100, v));
  salvar(chave, `${lim(x).toFixed(1)}% ${lim(y).toFixed(1)}%|${z.toFixed(2)}`, true);
}

/* --------------------------- Arrastar e zoom --------------------------- */
function chaveDaFoto(fotoEl) {
  const fotos = [...$('#previa .tela').querySelectorAll('.foto')].filter(f => f.querySelector('img'));
  const slots = SLOTS_FOTO.filter(f => alvo().m.campos.includes(f));
  const j = Math.max(0, Math.min(slots.length - 1, fotos.indexOf(fotoEl)));
  return j === 0 ? 'posFoto' : 'posFoto' + (j + 1);
}

function ativarArrasto() {
  const area = $('#previa');
  let arr = null;
  area.addEventListener('pointerdown', ev => {
    const f = ev.target.closest('.foto');
    if (!f || !f.querySelector('img')) return;
    const chave = chaveDaFoto(f), r = f.getBoundingClientRect();
    E.fotoAtiva = chave;
    arr = { chave, x0: ev.clientX, y0: ev.clientY, w: r.width, h: r.height, ini: lerPos(chave) };
    area.setPointerCapture(ev.pointerId);
    area.classList.add('arrastando');
    ev.preventDefault();
  });
  area.addEventListener('pointermove', ev => {
    if (!arr) return;
    const k = 1.4 / arr.ini.z;
    definirPos(arr.chave, { x: arr.ini.x - (ev.clientX - arr.x0) / arr.w * 100 * k, y: arr.ini.y - (ev.clientY - arr.y0) / arr.h * 100 * k });
  });
  const fim = () => { if (arr) { arr = null; area.classList.remove('arrastando'); } };
  area.addEventListener('pointerup', fim);
  area.addEventListener('pointercancel', fim);
  area.addEventListener('wheel', ev => {
    const f = ev.target.closest('.foto');
    if (!f || !f.querySelector('img')) return;
    ev.preventDefault();
    const chave = chaveDaFoto(f);
    E.fotoAtiva = chave;
    const z = Math.max(1, Math.min(2.5, lerPos(chave).z - ev.deltaY * 0.002));
    definirPos(chave, null, z);
    $('#zoom').value = z;
  }, { passive: false });
}

/* =============================== EXPORTAR =============================== */
/* Resolução de saída: 1440 px de largura (o máximo que o Instagram guarda hoje).
   O desenho é feito em 1080 e ampliado na hora de gerar a imagem, com a foto
   original em alta; o arquivo sai em JPEG de alta qualidade (leve para enviar). */
const LARGURA_SAIDA = 1440;
const QUALIDADE_JPEG = 0.95;
const tamanhoSaida = fmt => ({ w: LARGURA_SAIDA, h: Math.round(FORMATO[fmt].h * LARGURA_SAIDA / FORMATO[fmt].w) });

async function gerarPng(m, d) {
  const F = FORMATO[m.formato];
  const box = el('div', { className: 'exportando' });
  box.style.cssText = 'position:fixed;left:-30000px;top:0';
  box.innerHTML = m.render(d);
  document.body.appendChild(box);
  try {
    await document.fonts.ready;
    await Promise.all([...box.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
    const canvas = await htmlToImage.toCanvas(box.firstElementChild, { width: F.w, height: F.h, pixelRatio: LARGURA_SAIDA / F.w });
    return await new Promise(r => canvas.toBlob(r, 'image/jpeg', QUALIDADE_JPEG));
  } finally { box.remove(); }
}

const limparNome = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function arquivosAtuais(progresso) {
  const data = new Date().toISOString().slice(0, 10), out = [];
  if (ehCarrossel()) {
    const ss = slides();
    for (let i = 0; i < ss.length; i++) {
      progresso?.(`Gerando ${i + 1} de ${ss.length}…`);
      const m = modeloPorId(ss[i].tipo);
      const blob = await gerarPng(m, { ...dadosDoSlide(ss[i], E.banco, i, ss.length), numerar: E.numerar });
      out.push(new File([blob], `goya-carrossel-${data}-${pad2(i + 1)}.jpg`, { type: 'image/jpeg' }));
    }
    return out;
  }
  const { m, d } = alvo();
  progresso?.('Gerando…');
  const blob = await gerarPng(m, d);
  out.push(new File([blob], `goya-${E.modo}-${limparNome(m.nome)}-${data}.jpg`, { type: 'image/jpeg' }));
  return out;
}

// Antes de gerar: nenhum texto pode estar fora do espaço
function conferirAntesDeBaixar() {
  if (ehCarrossel()) {
    const ss = slides();
    const ruim = ss.findIndex((s, i) => !verificarPeca(htmlSlide(i)).ok);
    if (ruim >= 0) { E.sel = ruim; desenharTudo(); avisar(`O slide ${pad2(ruim + 1)} tem texto fora do espaço. Encurte o texto antes de baixar.`); return false; }
    return true;
  }
  const { m, d } = alvo();
  if (!cabe(m, d)) { avisar('Tem texto fora do espaço. Encurte o texto antes de baixar.'); return false; }
  return true;
}

/* Antes de baixar ou enviar: todo espaço de foto do modelo precisa de foto.
   (Salvar para continuar depois continua liberado.) */
const ORDINAL = ['1ª', '2ª', '3ª', '4ª'];
const juntar = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
function conferirFotos() {
  if (ehCarrossel()) {
    const ss = slides();
    for (let i = 0; i < ss.length; i++) {
      const n = fotosDoTipo(ss[i].tipo).length;
      if (!n) continue;
      const fs = (ss[i].fotos || []).slice(0, n);
      const faltam = [...Array(n).keys()].filter(j => fs[j] == null || !E.banco[fs[j]]);
      if (faltam.length) {
        E.sel = i; desenharTudo();
        avisar(!E.banco.length ? 'O carrossel ainda não tem fotos. Adicione as fotos do projeto antes de baixar.'
          : n === 1 ? `O slide ${pad2(i + 1)} está sem foto. Escolha a foto dele no Personalize.`
          : `O slide ${pad2(i + 1)} usa ${n} fotos: falta escolher a ${juntar(faltam.map(j => ORDINAL[j]))}.`);
        return false;
      }
      if (new Set(fs).size < fs.length) {
        E.sel = i; desenharTudo();
        avisar(`O slide ${pad2(i + 1)} está com a mesma foto repetida. Escolha fotos diferentes para cada espaço.`);
        return false;
      }
    }
    return true;
  }
  const { m } = alvo();
  const slots = SLOTS_FOTO.filter(f => m.campos.includes(f));
  const faltam = slots.filter(f => !E.fotos[f]);
  if (!faltam.length) return true;
  if (slots.length === 1) avisar('Este modelo precisa de uma foto. Escolha a foto antes de baixar.');
  else if (faltam.length === slots.length) avisar(`Este modelo usa ${slots.length} fotos e nenhuma foi escolhida. Escolha as fotos antes de baixar.`);
  else avisar(`Este modelo usa ${slots.length} fotos: falta escolher a ${juntar(faltam.map(f => ORDINAL[SLOTS_FOTO.indexOf(f)]))}.`);
  // destaca os espaços que faltam no Personalize
  document.querySelectorAll('#ajustes .slot.sem-foto').forEach(s => { s.classList.remove('pisca'); void s.offsetWidth; s.classList.add('pisca'); });
  document.querySelector('#ajustes .slot.sem-foto')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return false;
}

async function comBotao(botao, fn) {
  if (!conferirFotos()) return;
  if (!conferirAntesDeBaixar()) return;
  const txt = botao.textContent;
  botao.disabled = true;
  try { await fn(t => { botao.textContent = t; }); }
  catch (e) { console.error(e); avisar('Não consegui gerar as imagens. Tente de novo.'); }
  finally { botao.disabled = false; botao.textContent = txt; }
}

/* ================================ INÍCIO ================================ */
function desenharTudo() {
  document.body.dataset.modo = E.modo;
  document.querySelectorAll('.modos [data-modo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.modo === E.modo));
  if (ehCarrossel()) desenharFita();
  desenharPrevia();
  desenharAjustes();
  $('#baixar').textContent = ehCarrossel() ? `Baixar carrossel (${slides().length} imagens)` : (E.modo === 'story' ? 'Baixar story' : 'Baixar post');
  const vazio = ehCarrossel();
  $('#vazio-titulo').textContent = vazio ? 'Comece pelas fotos do projeto' : 'Comece pela foto';
  $('#vazio-texto').textContent = vazio ? 'Escolha várias de uma vez. Elas entram nos slides em ordem.' : 'Escolha uma foto do projeto ou arraste a imagem para cá.';
  $('#vazio-botao').textContent = vazio ? 'Escolher fotos' : 'Escolher foto';
  $('#in-vazio').multiple = vazio;
}

async function definirFotoPost(slot, arquivo) {
  if (!arquivo) return;
  avisar('Carregando a foto…');
  try {
    if (E.fotos[slot]) URL.revokeObjectURL(E.fotos[slot]);
    E.fotos[slot] = await carregarFoto(arquivo);
    for (const id in E.dados) { delete E.dados[id][slot === 'foto' ? 'posFoto' : 'pos' + slot[0].toUpperCase() + slot.slice(1)]; }
    desenharModelos(); desenharTudo();
    avisar(slot === 'foto' ? 'Foto carregada. Agora escolha o modelo.' : `${NOME_FOTO[+slot.slice(4) - 1]} carregada.`);
  } catch (e) { console.error(e); avisar(motivoFoto(arquivo)); }
}

async function adicionarAoBanco(arquivos) {
  if (!arquivos.length) return;
  avisar(`Carregando ${arquivos.length} foto${arquivos.length > 1 ? 's' : ''}…`);
  let falhou = null;
  for (const f of arquivos) { try { E.banco.push(await carregarFoto(f)); } catch (e) { console.error(e); falhou = f; } }
  if (falhou) { avisar(motivoFoto(falhou)); if (!E.banco.length) return; }
  preencherFotosVazias();
  desenharBanco(); desenharTudo();
  avisar(`${E.banco.length} foto${E.banco.length > 1 ? 's' : ''} no carrossel.`);
}

function trocarModo(modo) {
  E.modo = modo;
  E.fotoAtiva = 'posFoto';
  if (ehCarrossel()) { slides(); preencherFotosVazias(); desenharEstruturas(); desenharBanco(); }
  else { E.chip = 'todos'; desenharChips(); desenharModelos(); }
  desenharTudo();
}

function montarInterface() {
  document.querySelectorAll('.modos [data-modo]').forEach(b => b.onclick = () => trocarModo(b.dataset.modo));

  // fotos
  $('#in-foto').onchange = async e => { await definirFotoPost('foto', e.target.files[0]); e.target.value = ''; };
  $('#in-vazio').onchange = async e => {
    const fs = [...e.target.files];
    if (ehCarrossel()) await adicionarAoBanco(fs); else await definirFotoPost('foto', fs[0]);
    e.target.value = '';
  };
  $('#in-banco').onchange = async e => { await adicionarAoBanco([...e.target.files]); e.target.value = ''; };

  // soltar fotos na prévia
  const palco = $('.palco');
  palco.addEventListener('dragover', e => { e.preventDefault(); palco.classList.add('soltando'); });
  palco.addEventListener('dragleave', e => { if (!palco.contains(e.relatedTarget)) palco.classList.remove('soltando'); });
  palco.addEventListener('drop', async e => {
    e.preventDefault(); palco.classList.remove('soltando');
    const fs = [...e.dataTransfer.files].filter(x => x.type.startsWith('image/'));
    if (!fs.length) return;
    if (ehCarrossel()) await adicionarAoBanco(fs); else await definirFotoPost('foto', fs[0]);
  });

  // zoom e centralizar
  $('#zoom').oninput = e => definirPos(E.fotoAtiva, null, parseFloat(e.target.value));
  $('#centralizar').onclick = () => { salvar(E.fotoAtiva, '50% 50%'); $('#zoom').value = 1; };

  // restaurar
  $('#restaurar').onclick = () => {
    const { loja } = alvo();
    const guardado = { ...loja };
    for (const k of Object.keys(loja)) if (!k.startsWith('posFoto')) delete loja[k];
    desenharTudo(); if (!ehCarrossel()) atualizarMiniaturaPost();
    mostrarDesfazer('Textos e cores voltaram ao original.', () => { Object.assign(loja, guardado); desenharTudo(); if (!ehCarrossel()) atualizarMiniaturaPost(); });
  };

  // grade do perfil
  $('#ver-grade').onchange = e => { E.grade = e.target.checked; desenharPrevia(); };

  // numeração
  $('#numerar').onchange = e => { E.numerar = e.target.checked; desenharTudo(); };

  // janela de layout
  $('#fechar-janela').onclick = () => $('#janela-layout').close();
  $('#janela-layout').addEventListener('click', e => { if (e.target.id === 'janela-layout') e.target.close(); });

  // baixar / compartilhar
  $('#baixar').onclick = e => comBotao(e.currentTarget, async prog => {
    const files = await arquivosAtuais(prog);
    for (const f of files) {
      const a = el('a', { href: URL.createObjectURL(f), download: f.name });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      await new Promise(r => setTimeout(r, 250));
    }
    avisar(files.length > 1 ? `Pronto! ${files.length} imagens salvas em Downloads.` : 'Pronto! Imagem salva em Downloads.');
    registrarBaixado?.(files);
  });
  const share = $('#compartilhar');
  share.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] }));
  share.onclick = e => comBotao(e.currentTarget, async prog => {
    const files = await arquivosAtuais(prog);
    try { await navigator.share({ files }); registrarBaixado?.(files); } catch (err) { if (err.name !== 'AbortError') throw err; }
  });

  // legenda do post (fica guardada neste aparelho)
  const leg = $('#legenda-post');
  try { leg.value = localStorage.getItem('goya-legenda') || ''; } catch {}
  if (leg.value) $('#caixa-legenda').open = true;
  leg.oninput = () => { try { localStorage.setItem('goya-legenda', leg.value); } catch {} };
  $('#copiar').onclick = async () => {
    try { await navigator.clipboard.writeText(leg.value); } catch { leg.select(); document.execCommand('copy'); }
    avisar('Legenda copiada. É só colar no Instagram.');
  };

  new ResizeObserver(() => document.querySelectorAll('.quadro').forEach(encaixar)).observe(document.body);
  ativarArrasto();
  ativarArrastoFita();
}

document.fonts.load('300 40px "Ancizar Sans"').finally(() => {
  medirPecas();
  montarInterface();
  desenharChips();
  desenharModelos();
  marcarModeloAtivo();
  desenharTudo();
});

/* Demonstração (para revisão visual): ferramenta.html#demo=f12 ou #demo=carrossel
   carrega fotos de exemplo do próprio site. Não afeta o uso normal. */
window.addEventListener('load', async () => {
  const m = location.hash.match(/^#demo(?:=(\w+))?/);
  if (!m) return;
  await document.fonts.ready;
  await new Promise(r => setTimeout(r, 300));
  const arquivo = async n => new File([await (await fetch(`amostras/${String(n).padStart(2, '0')}.jpg`)).blob()], `f${n}.jpg`, { type: 'image/jpeg' });
  if (m[1] === 'carrossel') { trocarModo('carrossel'); await adicionarAoBanco(await Promise.all([1, 2, 3, 4, 5, 6, 7].map(arquivo))); return; }
  if (m[1] && modeloPorId(m[1])?.formato === 'story') trocarModo('story');
  await definirFotoPost('foto', await arquivo(7));
  if (m[1] && modeloPorId(m[1])) { E.modelo[E.modo] = m[1]; marcarModeloAtivo(); desenharTudo(); }
  $('#aviso').classList.remove('visivel');
});
