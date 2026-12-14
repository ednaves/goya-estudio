/* =====================================================================
   GOYA TERRA · Planejador da grade
   Mostra a grade do perfil como no Instagram:
     fixados  →  próximos posts (o mais recente primeiro)  →  posts atuais.
   - Posts atuais: ao vivo pelo conector do Instagram (config.js) ou
     imagens adicionadas à mão. Os fixados são marcados com o alfinete.
   - Próximos posts: o que está sendo feito agora + itens de "Meus posts".
   Tudo fica neste navegador. Depende de ferramenta.js e historico.js.
   ===================================================================== */

const PLANO = { atuais: [], fonte: '', atualizadoEm: 0, incluirAtual: true };
const lerLS = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const gravarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fixados = () => lerLS('goya-fixados', []);
const planoIds = () => lerLS('goya-plano', []);

/* --------------------------- posts atuais do perfil --------------------------- */
async function carregarAtuais({ forcar = false } = {}) {
  const url = window.GOYA_CONFIG?.perfilUrl;
  if (url) {
    const cache = lerLS('goya-perfil-cache', null);
    if (!forcar && cache && Date.now() - cache.em < 10 * 60 * 1000) {
      PLANO.atuais = cache.posts; PLANO.fonte = 'instagram'; PLANO.atualizadoEm = cache.em; return;
    }
    const r = await fetch(url.replace(/\/$/, '') + '/midia', { cache: 'no-store' });
    if (!r.ok) throw new Error('conector ' + r.status);
    const dados = await r.json();
    PLANO.atuais = (dados.posts || []).map(p => ({ id: p.id, img: p.imagem, link: p.link, data: p.data, tipo: p.tipo }));
    PLANO.fonte = 'instagram'; PLANO.atualizadoEm = Date.now();
    gravarLS('goya-perfil-cache', { em: PLANO.atualizadoEm, posts: PLANO.atuais });
    return;
  }
  // sem conector: imagens adicionadas à mão (guardadas no navegador)
  const itens = (await bdTodos()).filter(i => i.tipo === 'perfil').sort((a, b) => a.ordem - b.ordem);
  PLANO.atuais.forEach(p => p.img?.startsWith('blob:') && URL.revokeObjectURL(p.img));
  PLANO.atuais = itens.map(i => ({ id: i.id, img: URL.createObjectURL(i.blob) }));
  PLANO.fonte = itens.length ? 'manual' : '';
}

async function adicionarAtuaisManual(arquivos) {
  const existentes = (await bdTodos()).filter(i => i.tipo === 'perfil');
  // as imagens novas entram no topo (são as mais recentes), na ordem escolhida
  let base = Math.min(0, ...existentes.map(i => i.ordem)) - arquivos.length;
  for (const f of arquivos) {
    try {
      const url = await carregarFoto(f), blob = await (await fetch(url)).blob();
      URL.revokeObjectURL(url);
      await bdGravar({ id: 'p' + Date.now() + Math.random().toString(36).slice(2, 6), tipo: 'perfil', ordem: base++, blob, data: Date.now() });
    } catch (e) { console.warn(e); avisar(motivoFoto(f)); }
  }
}

/* ------------------------------ próximos posts ------------------------------ */
async function proximos() {
  const todos = await bdTodos(), porId = Object.fromEntries(todos.map(i => [i.id, i]));
  const lista = planoIds().map(id => porId[id]).filter(Boolean);
  const out = lista.map(i => ({ id: i.id, nome: i.nome, thumb: URL.createObjectURL(i.thumb), estado: i.estado, item: i }));
  if (PLANO.incluirAtual) out.unshift({ id: '_atual', nome: 'O post que estou fazendo', atual: true });
  return out;
}

// O que o post tem (para o ritmo): marca (G · T / monograma / logotipo), texto, só foto
function perfilDoHtml(html) {
  const texto = /class="(txt|rot|caixa|ficha)/.test(html);
  // foto com o selo discreto (só o monograma pequeno) conta como foto
  const soSelo = (html.match(/class="pc[ "]/g) || []).length === 1 && /class="pc mono"/.test(html) && !/class="logo"/.test(html);
  if (soSelo && !texto) return 'foto';
  const marca = marcaDoHtml(html);
  return marca ? 'marca' : texto ? 'texto' : 'foto';
}
function htmlDoEstado(st) {
  try {
    if (!st) return '';
    if (st.modo === 'carrossel') { const s = st.slides[0], m = modeloPorId(s.tipo); return m.render({ ...m.padrao, ...s.dados, foto: '', _n: 1, _total: st.slides.length }); }
    const m = modeloPorId(st.modelo); return m.render({ ...m.padrao, ...st.dados, foto: '' });
  } catch { return ''; }
}
function htmlAtual() {
  if (ehCarrossel()) return htmlSlide(0);
  const { m, d } = alvo();
  return m.formato === 'feed' ? m.render(d) : '';
}

/* --------------------------------- desenho --------------------------------- */
async function desenharPlano() {
  const lista = await proximos();
  const pins = fixados();
  const atuais = PLANO.atuais;
  const fix = pins.map(id => atuais.find(p => p.id === id)).filter(Boolean);
  const resto = atuais.filter(p => !pins.includes(p.id));
  const novos = [...lista].reverse();     // o último a publicar aparece primeiro

  // grade
  const g = $('#plano-grade');
  g.innerHTML = '';
  const cel = (conteudo, cls = '', titulo = '') => { const c = el('div', { className: 'pcel ' + cls, title: titulo }); c.innerHTML = conteudo; g.appendChild(c); return c; };
  for (const p of fix) {
    const c = cel(`<div class="pfoto" style="background-image:url(${p.img})"></div><button type="button" class="alfinete ativo" title="Desafixar" aria-label="Desafixar">${ICONE_PIN}</button>`, 'fixado');
    c.querySelector('.alfinete').onclick = () => alternarFixado(p.id);
  }
  novos.forEach((p, i) => {
    const n = lista.length - i;
    const fundo = p.atual
      ? (htmlAtual() ? `<div class="quadro" aria-hidden="true" style="aspect-ratio:1080/1350">${htmlAtual()}</div>` : '<div class="pvazio">Story não aparece na grade</div>')
      : `<div class="pfoto" style="background-image:url(${p.thumb})"></div>`;
    cel(fundo + `<span class="selo-novo">${p.atual ? 'Agora' : 'Próximo ' + n}</span>`, 'novo' + (p.atual ? ' atual' : ''), p.nome);
  });
  for (const p of resto) {
    const c = cel(`<div class="pfoto" style="background-image:url(${p.img})"></div><button type="button" class="alfinete" title="Marcar como fixado" aria-label="Marcar como fixado">${ICONE_PIN}</button>`);
    c.querySelector('.alfinete').onclick = () => alternarFixado(p.id);
  }
  const total = fix.length + novos.length + resto.length;
  for (let i = total; i < Math.max(9, Math.ceil(total / 3) * 3); i++) cel('', 'vaga');
  encaixarTodos(g);

  // lista de próximos
  const ul = $('#plano-lista');
  ul.innerHTML = '';
  if (!lista.length) ul.innerHTML = '<li class="nada">Nenhum post planejado. Adicione pelo botão abaixo.</li>';
  lista.forEach((p, i) => {
    const li = el('li');
    const capa = p.atual ? (htmlAtual() ? `<div class="quadro" aria-hidden="true" style="aspect-ratio:1080/1350">${htmlAtual()}</div>` : '') : `<img src="${p.thumb}" alt="">`;
    li.innerHTML = `<span class="ordem">${i + 1}</span><span class="mini-capa">${capa}</span><span class="nome">${p.nome}</span>
      ${p.atual ? '' : `<span class="acoes"><button type="button" title="Publicar antes" ${i <= (PLANO.incluirAtual ? 1 : 0) ? 'disabled' : ''}>↑</button><button type="button" title="Publicar depois" ${i === lista.length - 1 ? 'disabled' : ''}>↓</button><button type="button" title="Tirar do plano">×</button></span>`}`;
    if (!p.atual) {
      const [sobe, desce, tira] = li.querySelectorAll('.acoes button');
      const ids = planoIds(), k = ids.indexOf(p.id);
      sobe.onclick = () => { [ids[k - 1], ids[k]] = [ids[k], ids[k - 1]]; gravarLS('goya-plano', ids); desenharPlano(); };
      desce.onclick = () => { [ids[k + 1], ids[k]] = [ids[k], ids[k + 1]]; gravarLS('goya-plano', ids); desenharPlano(); };
      tira.onclick = () => { gravarLS('goya-plano', ids.filter(x => x !== p.id)); desenharPlano(); };
    }
    ul.appendChild(li);
  });
  encaixarTodos(ul);

  // fonte do perfil
  const st = $('#plano-fonte');
  st.textContent = PLANO.fonte === 'instagram'
    ? `Ao vivo do Instagram · atualizado às ${new Date(PLANO.atualizadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
    : PLANO.fonte === 'manual' ? `${atuais.length} posts adicionados à mão` : 'Nenhum post do perfil ainda.';
  $('#plano-atualizar').hidden = !window.GOYA_CONFIG?.perfilUrl;
  $('#plano-manual').hidden = !!window.GOYA_CONFIG?.perfilUrl;
  $('#plano-limpar').hidden = PLANO.fonte !== 'manual';
  $('#plano-conectar').hidden = !!window.GOYA_CONFIG?.perfilUrl;

  // ritmo
  const seq = [
    ...fix.map(() => null),
    ...novos.map(p => perfilDoHtml(p.atual ? htmlAtual() : htmlDoEstado(p.estado))),
    ...resto.map(() => null),
  ];
  const conhecidos = novos.map(p => perfilDoHtml(p.atual ? htmlAtual() : htmlDoEstado(p.estado)));
  const conta = t => conhecidos.filter(x => x === t).length;
  const msgs = [];
  if (conhecidos.length) msgs.push(`Nos próximos ${conhecidos.length}: ${conta('foto')} só de foto, ${conta('texto')} com texto, ${conta('marca')} com marca.`);
  for (let i = 0; i < seq.length - 1; i++) if (seq[i] === 'marca' && seq[i + 1] === 'marca') { msgs.push('Dois posts com marca ficaram lado a lado. Intercale com um só de foto.'); break; }
  if (conhecidos.length >= 3 && conta('foto') < conhecidos.length / 2) msgs.push('Pouca foto pura. O ideal é que a maioria seja foto de obra.');
  if (pins.length > 3) msgs.push('O Instagram deixa fixar no máximo 3 posts.');
  if (!msgs.length) msgs.push('Adicione os próximos posts para ver o ritmo da grade.');
  $('#plano-ritmo').innerHTML = msgs.map(m => `<li>${m}</li>`).join('');
}

const ICONE_PIN = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M14 3l7 7-2 2-1-1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4-1-1z"/></svg>';

function alternarFixado(id) {
  const pins = fixados();
  const novo = pins.includes(id) ? pins.filter(x => x !== id) : [...pins, id];
  if (novo.length > 3) return avisar('O Instagram deixa fixar no máximo 3 posts.');
  gravarLS('goya-fixados', novo);
  desenharPlano();
}

/* ------------------------- escolher de "Meus posts" ------------------------- */
async function abrirEscolha() {
  const box = $('#plano-escolha');
  if (!box.hidden) { box.hidden = true; return; }
  const ids = planoIds();
  const itens = (await bdTodos()).filter(i => (i.tipo === 'salvo' || i.tipo === 'baixado') && !ids.includes(i.id) && i.estado?.modo !== 'story').sort((a, b) => b.data - a.data);
  box.innerHTML = itens.length ? '' : '<p class="nada">Nada em "Meus posts" ainda. Salve ou baixe um post e ele aparece aqui.</p>';
  for (const it of itens) {
    const b = el('button', { type: 'button', className: 'opcao-plano', title: it.nome });
    b.innerHTML = `<img src="${URL.createObjectURL(it.thumb)}" alt=""><span>${it.nome}</span>`;
    b.onclick = () => { gravarLS('goya-plano', [...planoIds(), it.id]); box.hidden = true; desenharPlano(); };
    box.appendChild(b);
  }
  box.hidden = false;
}

/* --------------------------------- abrir --------------------------------- */
async function abrirPlanejador() {
  $('#janela-plano').showModal();
  $('#plano-incluir').checked = PLANO.incluirAtual;
  try { await carregarAtuais(); } catch (e) { console.warn(e); avisar('Não consegui falar com o Instagram agora. Mostrando a última versão salva.'); }
  desenharPlano();
}

function montarPlanejador() {
  $('#abrir-plano').onclick = abrirPlanejador;
  $('#fechar-plano').onclick = () => $('#janela-plano').close();
  $('#janela-plano').addEventListener('click', e => { if (e.target.id === 'janela-plano') e.target.close(); });
  $('#plano-incluir').onchange = e => { PLANO.incluirAtual = e.target.checked; desenharPlano(); };
  $('#plano-adicionar').onclick = abrirEscolha;
  $('#plano-atualizar').onclick = async e => {
    const b = e.currentTarget, t = b.textContent; b.disabled = true; b.textContent = 'Atualizando…';
    try { await carregarAtuais({ forcar: true }); avisar('Perfil atualizado.'); }
    catch (err) { console.warn(err); avisar('Não consegui falar com o Instagram agora. Tente de novo em instantes.'); }
    finally { b.disabled = false; b.textContent = t; desenharPlano(); }
  };
  $('#in-perfil').onchange = async e => { await adicionarAtuaisManual([...e.target.files]); e.target.value = ''; await carregarAtuais(); desenharPlano(); };
  $('#plano-limpar').onclick = async () => {
    if (!confirm('Tirar as imagens do perfil atual do planejador? (Seus posts salvos continuam.)')) return;
    for (const i of (await bdTodos()).filter(i => i.tipo === 'perfil')) await bdApagar(i.id);
    gravarLS('goya-fixados', []);
    await carregarAtuais(); desenharPlano();
  };
  $('#plano-conectar').onclick = () => avisar('Para puxar o perfil sozinho, o Instagram precisa ser conectado uma vez. Fale com o Edson (@naves_edson).');
}
montarPlanejador();
